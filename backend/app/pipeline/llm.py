"""Who answers the agents' prompts.

`Live` asks the models whose keys are in the environment. `Recorded` answers
from files, so a run can be repeated exactly, in tests and without a key; a
prompt nobody has answered yet is written down and the run stops there.
"""

import hashlib
import json
from pathlib import Path
from typing import Literal, Protocol, TypeVar

from pydantic import BaseModel, ValidationError

from app.config import settings

T = TypeVar("T", bound=BaseModel)
Role = Literal["drafter", "tester"]
REPAIRS = 2

_JSON = """
Answer with one JSON object and nothing else. It must fit this JSON schema:
{schema}
"""


class Waiting(Exception):
    """A recorded run has reached a prompt without an answer."""


class Model(Protocol):
    def complete(self, role: Role, scheme_id: str, prompt: str) -> str: ...


def ask(model: Model, role: Role, scheme_id: str, prompt: str, schema: type[T]) -> T:
    """One typed answer. An answer that does not fit goes back with the error."""
    full = prompt + _JSON.format(schema=json.dumps(schema.model_json_schema()))
    text = model.complete(role, scheme_id, full)
    for _ in range(REPAIRS):
        try:
            return schema.model_validate_json(text)
        except ValidationError as exc:
            again = f"{full}\nYour last answer did not fit:\n{exc}\nReturn it corrected.\n"
            text = model.complete(role, scheme_id, again)
    return schema.model_validate_json(text)


class Live:
    """Gemini or Groq. With both keys the tester gets the other company's
    model, so that the two agents do not share the same blind spots."""

    def __init__(self) -> None:
        keys = {"gemini": settings.gemini_api_key, "groq": settings.groq_api_key}
        ready = [name for name, key in keys.items() if key]
        if not ready:
            raise SystemExit("Set GROQ_API_KEY or GEMINI_API_KEY in .env, or use --recorded.")
        first = settings.primary_llm if settings.primary_llm in ready else ready[0]
        other = next((name for name in ready if name != first), first)
        self.provider: dict[Role, str] = {"drafter": first, "tester": other}

    def complete(self, role: Role, scheme_id: str, prompt: str) -> str:
        if self.provider[role] == "gemini":
            from app.llm import gemini

            return gemini.complete_json(prompt)
        from app.llm import groq_client

        return groq_client.complete(prompt, json_mode=True)


class Recorded:
    def __init__(self, answers: Path, pending: Path | None = None) -> None:
        self.answers = answers
        self.pending = pending
        self.used: set[Path] = set()

    def complete(self, role: Role, scheme_id: str, prompt: str) -> str:
        key = hashlib.sha256(prompt.encode("utf-8")).hexdigest()[:12]
        name = f"{scheme_id}/{role}-{key}"
        answer = self.answers / f"{name}.json"
        if answer.exists():
            self.used.add(answer)
            return answer.read_text(encoding="utf-8")
        if self.pending is not None:
            question = self.pending / f"{name}.md"
            question.parent.mkdir(parents=True, exist_ok=True)
            question.write_text(prompt, encoding="utf-8")
        raise Waiting(name)

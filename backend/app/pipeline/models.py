"""What the agents hand over. Everything a model returns is one of these."""

from typing import Any, Literal

from pydantic import BaseModel, Field

from app.extraction.propose import ConditionDraft


class DraftRule(BaseModel):
    id: str
    kind: Literal["require", "exclude"]
    when: ConditionDraft
    clause: str
    ask: str
    # "confirm": an unanswered question still shows the scheme, with confirm_text.
    if_unknown: Literal["ask", "confirm"] = "ask"
    confirm_text: str = ""
    # The state checks this against its own papers; verify_hint says which.
    self_declared: bool = False
    verify_hint: str = ""


class DraftCheck(BaseModel):
    """An official condition no question covers: the person confirms it."""

    id: str
    text: str
    clause: str
    hide_when: ConditionDraft | None = None


class LeftOut(BaseModel):
    sentence: str
    reason: str


class Draft(BaseModel):
    rules: list[DraftRule]
    checks: list[DraftCheck] = []
    left_out: list[LeftOut] = []


class Dispute(BaseModel):
    """The drafter's answer when it thinks a test person is wrong, not the rule."""

    person: int
    reason: str


class Revision(BaseModel):
    draft: Draft
    disputes: list[Dispute] = []


class Person(BaseModel):
    who: str
    facts: dict[str, Any]
    answer: Literal["yes", "no"]
    because: str


class Judgement(BaseModel):
    """What the page says about a family that code made up."""

    family: int
    answer: Literal["yes", "no", "unsure"]
    because: str = ""


class Judgements(BaseModel):
    judgements: list[Judgement]


class People(BaseModel):
    people: list[Person] = Field(min_length=1)
    skipped: str = ""

"""What code can prove about a draft without asking a model.

Every problem is one sentence the drafter can act on. The two that matter most:
a quote that is not on the page, and an official condition nobody mentioned.
"""

import random
import re
from collections.abc import Iterator

from pydantic import ValidationError

from app.agent.state import UserProfile
from app.extraction.propose import NON_RULE_FIELDS, ConditionDraft
from app.ingestion.models import CorpusDoc
from app.pipeline.compare import profile
from app.pipeline.families import family
from app.pipeline.models import Draft, Person
from app.pipeline.page import conditions, on_page, same_sentence
from app.rules.engine import Condition, OfficialCheck, Rule, SchemeRules, evaluate_condition

CASTES = {"sc", "st", "obc", "dnt", "ews", "general"}
MAX_CHECK_WORDS = 40
TRIED = 300  # families every draft is tried on
_UNITS = [
    "zero",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
]  # noqa: E501
_TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
WORDS = {word: n for n, word in enumerate(_UNITS)} | {
    word: 10 * n for n, word in enumerate(_TENS, 2)
}
SCALE = {"lakh": 100_000, "lac": 100_000, "crore": 10_000_000, "thousand": 1_000, "hundred": 100}
_NUMBER = re.compile(
    rf"(\d[\d,]*(?:\.\d+)?|\b(?:{'|'.join(WORDS)})\b)\s*({'|'.join(SCALE)})?", re.I
)


def leaves(condition: Condition) -> Iterator[Condition]:
    children = condition.any or condition.all
    if children:
        for child in children:
            yield from leaves(child)
    else:
        yield condition


def normalised(draft: ConditionDraft) -> dict:
    """The engine's form, with two traps closed: caste is asked as caste (a
    Muslim weaver can be OBC), and what someone studies implies that they study."""
    if draft.any_of is not None:
        return {"any": [normalised(c) for c in draft.any_of]}
    if draft.all_of is not None:
        return {"all": [normalised(c) for c in draft.all_of]}
    if isinstance(draft.value, list):
        parts = [normalised(ConditionDraft(field=draft.field, op=draft.op, value=v))
                 for v in draft.value]  # fmt: skip
        return {"all" if draft.op == "ne" else "any": parts}
    leaf = {"field": draft.field, "op": draft.op, "value": draft.value}
    if draft.field == "social_category" and draft.value in CASTES:
        return leaf | {"field": "caste_group"}
    if draft.field == "study_level" and draft.op == "eq":
        return {"all": [{"field": "is_student", "op": "eq", "value": True}, leaf]}
    return leaf


def _value_problem(leaf: Condition) -> str | None:
    if leaf.field in NON_RULE_FIELDS:
        return f"{leaf.field} cannot be tested"
    try:
        kept = getattr(UserProfile.model_validate({leaf.field: leaf.value}), leaf.field)
    except ValidationError:
        kept = None
    if kept is None or kept != leaf.value or isinstance(kept, bool) != isinstance(leaf.value, bool):
        return f"{leaf.value!r} is not a value {leaf.field} can have"
    return None


def numbers(text: str) -> set[float]:
    found: set[float] = set()
    for digits, scale in _NUMBER.findall(text):
        word = digits.lower()
        n = float(WORDS[word]) if word in WORDS else float(digits.replace(",", ""))
        found |= {n, n * SCALE[scale.lower()]} if scale else {n}
    return found


def _number_is_quoted(leaf: Condition, clause: str, year: int) -> bool:
    """A limit has to stand in its own sentence, give or take "below", the step
    from a month to a year, and an age worked out from a year of birth."""
    value = leaf.value
    if isinstance(value, bool) or not isinstance(value, int) or value <= 1:
        return True
    found = numbers(clause)
    near = {n + step for n in found for step in (-1, 0, 1)}
    near |= {n * 12 for n in found} | {n / 12 for n in found}
    if leaf.field in ("age", "daughter_age"):
        # "below 40, relaxed by 5 years for SC"
        near |= {a + b + step for a in found for b in found for step in (-1, 0, 1)}
        near |= {year - n + step for n in found if n > 1900 for step in (-1, 0, 1)}
    return any(abs(value - n) < 1 for n in near)


def build(draft: Draft, doc: CorpusDoc) -> tuple[SchemeRules | None, list[str]]:
    """The draft as engine rules, without the parts that cannot run, and why."""
    problems: list[str] = []
    rules: list[Rule] = []
    checks: list[OfficialCheck] = []
    for r in draft.rules:
        try:
            rules.append(
                Rule.model_validate(
                    r.model_dump(exclude={"when"})
                    | {
                        "when": normalised(r.when),
                        "source_url": doc.page_url,
                        "review_status": "proposed",
                    }
                )
            )
        except ValidationError as exc:
            problems.append(f"rule {r.id}: {exc.errors()[0]['msg']}")
    for c in draft.checks:
        try:
            checks.append(
                OfficialCheck(
                    id=c.id,
                    text=c.text,
                    clause=c.clause,
                    source_url=doc.page_url,
                    skip_when=normalised(c.hide_when) if c.hide_when else None,
                )
            )
        except ValidationError as exc:
            problems.append(f"check {c.id}: {exc.errors()[0]['msg']}")
    for part in [*rules, *checks]:
        condition = part.when if isinstance(part, Rule) else part.skip_when
        bad = [p for leaf in leaves(condition) if (p := _value_problem(leaf))] if condition else []
        problems += [f"{part.id}: {p}" for p in bad]
        if bad:
            (rules if isinstance(part, Rule) else checks).remove(part)
    if not rules:
        return None, [*problems, "there is no rule that can run"]
    version = doc.fetched_at[:10]
    scheme = SchemeRules(scheme_id=doc.scheme_id, version=version, rules=rules, checks=checks)
    return scheme, problems


def home_state(scheme: SchemeRules) -> str:
    """Where the scheme's families live: its own state, or any if it has none."""
    for rule in scheme.rules:
        for leaf in leaves(rule.when):
            if leaf.field == "state" and leaf.op == "eq":
                return str(leaf.value)
    return "Bihar"


def _undecidable(scheme: SchemeRules) -> list[str]:
    """Rules that hang on something this family would never be asked."""
    rng = random.Random(0)
    state = home_state(scheme)
    families = [profile(family(rng, state)) for _ in range(TRIED)]
    out = []
    for rule in scheme.rules:
        if rule.if_unknown == "confirm":
            continue
        stuck = [f for f in families if evaluate_condition(rule.when, f) is None]
        if stuck:
            unknown = {x.field for x in leaves(rule.when) if getattr(stuck[0], x.field) is None}
            out.append(
                f"rule {rule.id}: a family where {' and '.join(sorted(unknown))} does not "
                "apply can never be decided. Test first whether it does (has_daughter before "
                "daughter_age, "
                "is_student before study_level) with all_of."
            )
    return out


def problems_with(draft: Draft, doc: CorpusDoc) -> list[str]:
    scheme, problems = build(draft, doc)
    ids = [part.id for part in [*draft.rules, *draft.checks]]
    problems += [f"the id {i} is used twice" for i in sorted({i for i in ids if ids.count(i) > 1})]
    for part in [*draft.rules, *draft.checks]:
        if not on_page(part.clause, doc):
            problems.append(f'{part.id}: this quote is not on the page: "{part.clause}"')
    for c in draft.checks:
        if len(c.text.split()) > MAX_CHECK_WORDS:
            problems.append(f"check {c.id}: the text is longer than {MAX_CHECK_WORDS} words")
    for rule in scheme.rules if scheme else []:
        for leaf in leaves(rule.when):
            if not _number_is_quoted(leaf, rule.clause, int(doc.fetched_at[:4])):
                problems.append(
                    f"rule {rule.id}: {leaf.value} is not in the sentence it quotes. "
                    "Quote the sentence that has it, or correct the number."
                )
    fixed: dict[str, set] = {}
    for rule in scheme.rules if scheme else []:
        if rule.kind == "require" and rule.when.field and rule.when.op == "eq":
            fixed.setdefault(rule.when.field, set()).add(rule.when.value)
    problems += [
        f"nobody can pass: separate rules need {name} to be {' and '.join(map(str, values))}. "
        "Alternatives belong in one rule with any_of."
        for name, values in fixed.items()
        if len(values) > 1
    ]
    problems += _undecidable(scheme) if scheme else []
    quoted = [part.clause for part in [*draft.rules, *draft.checks]]
    quoted += [skipped.sentence for skipped in draft.left_out]
    problems += [
        f'no rule or check mentions this condition: "{line}"'
        for line in conditions(doc)
        if not any(same_sentence(line, quote) for quote in quoted)
    ]
    return problems


def problems_with_person(person: Person, doc: CorpusDoc) -> list[str]:
    problems = []
    for name, value in person.facts.items():
        if name not in UserProfile.model_fields or name in NON_RULE_FIELDS:
            problems.append(f"{name} is not a fact in the list")
            continue
        try:
            UserProfile.model_validate({name: value})
        except ValidationError:
            problems.append(f"{value!r} is not a value {name} can have")
    if not on_page(person.because, doc):
        problems.append(f'this quote is not on the page: "{person.because}"')
    return problems

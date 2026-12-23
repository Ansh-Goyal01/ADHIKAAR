"""Deterministic eligibility engine — three-valued logic over typed facts.

Every rule is one clause of official scheme text made executable:
- `require` rules must hold; `exclude` rules must not.
- A rule over a missing fact evaluates to *unknown* — never guessed. Unknowns
  surface as questions, and a scheme with unknowns yields `need_more_info`.
- `self_declared` marks facts the state ultimately verifies (e.g. BPL lists):
  if such a rule is decisive, `eligible` is softened to `likely_eligible`.
- `checks` are official conditions the questionnaire does NOT evaluate. They are
  never silently dropped: while one is open the best possible verdict is
  `likely_eligible`, and the condition is handed to the person to confirm.
- `availability` records a scheme that has closed, paused or been replaced. No
  profile can qualify for it, whatever the eligibility text still says.
"""

from typing import Literal

from pydantic import BaseModel, model_validator

from app.agent.state import (
    Availability,
    ConfirmationStep,
    NearMiss,
    NearMissCondition,
    Op,
    UserProfile,
    Verdict,
)

RuleStatus = Literal["met", "failed", "excluded", "unknown"]

# Shown with every result from rules only machines have read (evaluate.ts has it too).
UNREAD_NOTE = (
    "No person has compared this scheme's rules with its official page yet. "
    "Read the page before you go."
)


class Condition(BaseModel):
    """A leaf comparison on one profile field, or an any/all combinator."""

    field: str | None = None
    op: Op | None = None
    value: bool | int | str | None = None
    any: list["Condition"] | None = None
    all: list["Condition"] | None = None

    @model_validator(mode="after")
    def _exactly_one_form(self) -> "Condition":
        forms = sum([self.field is not None, self.any is not None, self.all is not None])
        if forms != 1:
            raise ValueError("condition must be exactly one of: leaf(field/op/value), any, all")
        if self.field is not None:
            if self.op is None:
                raise ValueError(f"leaf condition on {self.field!r} needs an op")
            if self.field not in UserProfile.model_fields:
                raise ValueError(f"unknown profile field {self.field!r}")
        return self


def _compare(actual: bool | int | str, op: Op, value: bool | int | str) -> bool:
    match op:
        case "eq":
            return actual == value
        case "ne":
            return actual != value
        case "gt":
            return actual > value
        case "gte":
            return actual >= value
        case "lt":
            return actual < value
        case "lte":
            return actual <= value


def evaluate_condition(condition: Condition, profile: UserProfile) -> bool | None:
    """Three-valued: True, False, or None (a needed fact is missing)."""
    if condition.any is not None:
        results = [evaluate_condition(c, profile) for c in condition.any]
        if any(r is True for r in results):
            return True
        return None if any(r is None for r in results) else False
    if condition.all is not None:
        results = [evaluate_condition(c, profile) for c in condition.all]
        if any(r is False for r in results):
            return False
        return None if any(r is None for r in results) else True

    actual = getattr(profile, condition.field)
    if actual is None:
        return None
    return _compare(actual, condition.op, condition.value)


class Rule(BaseModel):
    id: str
    kind: Literal["require", "exclude"]
    when: Condition
    clause: str  # the official text this rule encodes, verbatim or tightly quoted
    source_url: str
    ask: str  # plain-language question to resolve an unknown
    self_declared: bool = False
    # For self_declared rules: where/how the person can confirm the fact the
    # state will verify (office, portal, helpline). Shown on conditional
    # verdicts so "likely eligible" always comes with a concrete next step.
    verify_hint: str = ""
    # Human verification state, versioned with the rule itself:
    # proposed = LLM-drafted, lives only in rules/proposed/ (never loaded by
    # the engine); encoded = machine-encoded + unit-tested; verified = a human
    # read the rule beside its source clause and certified it. Only the signer
    # moves a rule forward.
    review_status: Literal["proposed", "encoded", "verified"] = "encoded"
    # What an unanswered fact means for this rule. `ask`: the verdict waits for
    # the answer (need_more_info). `confirm`: the rule is a rarer exclusion, so
    # it doesn't hold the verdict back — it is listed for the person to confirm,
    # and a real answer still settles it either way.
    if_unknown: Literal["ask", "confirm"] = "ask"
    # Plain sentence shown while a `confirm` rule is unanswered; phrased so that
    # "yes, that's right" means the rule is satisfied.
    confirm_text: str = ""
    # Free-text flag for the human reviewer (e.g. auto-composed OR groups the
    # signer should confirm). Review metadata only; the engine ignores it.
    notes_for_reviewer: str = ""

    @model_validator(mode="after")
    def _confirm_rules_say_what_to_confirm(self) -> "Rule":
        if self.if_unknown == "confirm" and not self.confirm_text.strip():
            raise ValueError(f"rule {self.id!r} is if_unknown=confirm but has no confirm_text")
        return self


class OfficialCheck(BaseModel):
    """An official condition the questions do not cover, shown to the person
    as something to confirm. `skip_when` drops it once the profile already
    settles it (or shows it can't apply)."""

    id: str
    text: str  # plain-language statement that should be true of the person
    clause: str  # the official text, quoted
    source_url: str
    skip_when: Condition | None = None
    review_status: Literal["encoded", "verified"] = "encoded"


class SchemeRules(BaseModel):
    scheme_id: str
    version: str
    rules: list[Rule]
    checks: list[OfficialCheck] = []
    availability: Availability | None = None
    # Honest omissions: criteria in the official text that the rules do not yet
    # encode. Surfaced on the sign-off checklist and the site's limitations page.
    simplifications: list[str] = []

    @property
    def read_by_a_person(self) -> bool:
        return all(rule.review_status == "verified" for rule in self.rules)


class RuleFinding(BaseModel):
    rule_id: str
    kind: Literal["require", "exclude"]
    status: RuleStatus
    clause: str
    source_url: str
    ask: str
    self_declared: bool
    verify_hint: str = ""
    if_unknown: Literal["ask", "confirm"] = "ask"
    confirm_text: str = ""

    @property
    def blocks_as_unknown(self) -> bool:
        return self.status == "unknown" and self.if_unknown == "ask"


class RuleVerdict(BaseModel):
    scheme_id: str
    verdict: Verdict
    findings: list[RuleFinding]
    open_checks: list[OfficialCheck] = []
    availability: Availability | None = None
    # Set while no person has read the rules beside the official page.
    unread_page: str = ""

    @property
    def unknown_asks(self) -> list[str]:
        return [f.ask for f in self.findings if f.blocks_as_unknown]

    @property
    def confirmation_items(self) -> list[ConfirmationStep]:
        """Everything a conditional verdict rests on, in rule order, then the
        official conditions no question covers."""
        items: list[ConfirmationStep] = []
        for f in self.findings:
            if f.self_declared and f.status == "met" and f.verify_hint:
                kind, text = "self_declared", f.verify_hint
            elif f.status == "unknown" and f.if_unknown == "confirm":
                kind, text = "unanswered", f.confirm_text
            else:
                continue
            items.append(
                ConfirmationStep(
                    rule_id=f.rule_id,
                    kind=kind,
                    text=text,
                    clause=f.clause,
                    source_url=f.source_url,
                )
            )
        items.extend(
            ConfirmationStep(
                rule_id=c.id,
                kind="unchecked",
                text=c.text,
                clause=c.clause,
                source_url=c.source_url,
            )
            for c in self.open_checks
        )
        if self.unread_page:
            items.append(
                ConfirmationStep(
                    rule_id="unread", kind="unread", text=UNREAD_NOTE, clause="",
                    source_url=self.unread_page,
                )
            )
        return items

    @property
    def confirmations(self) -> list[str]:
        """The same, as plain sentences."""
        return [item.text for item in self.confirmation_items]


# Who someone is, what they do or want, and what has happened to them. "You would
# get this if you had TB" helps nobody, so these never make a near miss.
SITUATION_FACTS = frozenset(
    """
    is_farmer is_artisan is_daily_wage is_self_employed is_unemployed
    is_handloom_weaver is_fisher keeps_animals is_sanitation_worker
    is_plantation_worker is_performing_artist wants_business wants_training
    wants_savings wants_study_abroad wants_research has_tb_patient
    has_cancer_patient has_serious_illness has_leprosy_disability child_lost_parent
    has_no_toilet has_construction_worker_card has_factory_worker_under_15k
    played_for_state_or_country is_ex_serviceman_family is_capf_family
    is_state_police_family is_rpf_family is_freedom_fighter_family caste_group is_pregnant cultivates_crops is_farmer_with_land
    is_street_vendor is_vishwakarma_trade_artisan is_post_matric_student
    is_student study_level
    """.split()
)


def _blocking_leaves(
    condition: Condition, profile: UserProfile, blocking: bool
) -> list[NearMissCondition]:
    """Leaves that decide the blocker. For a failed require (`blocking=False`)
    these are the leaves evaluating False — what the person doesn't satisfy.
    For a triggered exclude (`blocking=True`) the leaves evaluating True —
    what pulls them into the exclusion."""
    if condition.any is not None or condition.all is not None:
        return [
            leaf
            for child in (condition.any or condition.all or [])
            for leaf in _blocking_leaves(child, profile, blocking)
        ]
    if evaluate_condition(condition, profile) is blocking:
        return [
            NearMissCondition(field=condition.field, op=condition.op, value=condition.value)
        ]
    return []


def find_near_miss(
    scheme: SchemeRules, verdict: "RuleVerdict", profile: UserProfile
) -> NearMiss | None:
    """A near miss is a not_eligible verdict with exactly one failed/excluded
    rule where re-evaluating WITHOUT that rule yields eligible or
    likely_eligible — i.e. one blocker away, nothing else missing."""
    if verdict.verdict != "not_eligible" or scheme.availability is not None:
        return None
    blockers = [f for f in verdict.findings if f.status in ("failed", "excluded")]
    if len(blockers) != 1:
        return None
    blocker = blockers[0]

    rule = next(r for r in scheme.rules if r.id == blocker.rule_id)
    conditions = _blocking_leaves(rule.when, profile, blocking=rule.kind == "exclude")
    if any(leaf.field in SITUATION_FACTS for leaf in conditions):
        return None

    remaining = SchemeRules(
        scheme_id=scheme.scheme_id,
        version=scheme.version,
        rules=[r for r in scheme.rules if r.id != blocker.rule_id],
        checks=scheme.checks,
    )
    unlocked = evaluate_scheme(remaining, profile).verdict
    if unlocked not in ("eligible", "likely_eligible"):
        return None

    return NearMiss(
        rule_id=rule.id,
        kind=rule.kind,
        clause=rule.clause,
        source_url=rule.source_url,
        ask=rule.ask,
        unlocked_verdict=unlocked,
        conditions=conditions,
    )


def _rule_status(rule: Rule, profile: UserProfile) -> RuleStatus:
    holds = evaluate_condition(rule.when, profile)
    if holds is None:
        return "unknown"
    if rule.kind == "require":
        return "met" if holds else "failed"
    return "excluded" if holds else "met"


def evaluate_scheme(scheme: SchemeRules, profile: UserProfile) -> RuleVerdict:
    findings = [
        RuleFinding(
            rule_id=rule.id,
            kind=rule.kind,
            status=_rule_status(rule, profile),
            clause=rule.clause,
            source_url=rule.source_url,
            ask=rule.ask,
            self_declared=rule.self_declared,
            verify_hint=rule.verify_hint,
            if_unknown=rule.if_unknown,
            confirm_text=rule.confirm_text,
        )
        for rule in scheme.rules
    ]
    # A check stays open unless the profile positively settles it.
    open_checks = [
        check
        for check in scheme.checks
        if check.skip_when is None or evaluate_condition(check.skip_when, profile) is not True
    ]

    if scheme.availability is not None:
        verdict: Verdict = "not_eligible"
    elif any(f.status in ("failed", "excluded") for f in findings):
        verdict = "not_eligible"
    elif any(f.blocks_as_unknown for f in findings):
        verdict = "need_more_info"
    elif (
        open_checks
        or not scheme.read_by_a_person
        or any(f.self_declared or f.status == "unknown" for f in findings)
    ):
        verdict = "likely_eligible"
    else:
        verdict = "eligible"
    return RuleVerdict(
        scheme_id=scheme.scheme_id,
        verdict=verdict,
        findings=findings,
        open_checks=open_checks,
        availability=scheme.availability,
        unread_page="" if scheme.read_by_a_person else scheme.rules[0].source_url,
    )

"""The rule-writing agents, with a scripted model in place of the real ones."""

import json
import random
import re

import pytest

from app.ingestion.models import CorpusDoc
from app.pipeline import prompts
from app.pipeline.checks import build, numbers, problems_with, problems_with_person
from app.pipeline.compare import outcome
from app.pipeline.families import family
from app.pipeline.graph import MAX_REVISIONS, needs_attention, run_pipeline
from app.pipeline.llm import Recorded, Waiting, ask
from app.pipeline.models import Draft, People, Person
from app.pipeline.page import conditions, on_page, same_sentence
from app.pipeline.probe import decides, probes
from app.pipeline.report import report
from app.pipeline.review import as_yaml, review
from app.rules.engine import SchemeRules

PAGE = CorpusDoc(
    scheme_id="demo",
    short_name="Demo",
    name="Demo pension",
    category="pension",
    level="State",
    ministry="",
    page_url="https://example.gov.in/demo",
    references=[],
    fetched_at="2026-12-24",
    sections={
        "details": "A monthly pension for old farmers.",
        "eligibility": "1. The applicant must be 60 years of age or above.\n"
        "1. Annual family income should not exceed ₹1.20 lakh.\n"
        "1. The applicant must not own a tractor.",
        "exclusions": "",
    },
)
AGE = {
    "id": "age",
    "kind": "require",
    "when": {"field": "age", "op": "gte", "value": 60},
    "clause": "The applicant must be 60 years of age or above.",
    "ask": "Are you 60 or older?",
}
INCOME = {
    "id": "income",
    "kind": "require",
    "when": {"field": "annual_family_income_inr", "op": "lte", "value": 120000},
    "clause": "Annual family income should not exceed ₹1.20 lakh.",
    "ask": "Is your family's yearly income ₹1,20,000 or less?",
}
TRACTOR = {
    "id": "tractor",
    "text": "You do not own a tractor.",
    "clause": "The applicant must not own a tractor.",
}
GOOD = {"rules": [AGE, INCOME], "checks": [TRACTOR]}


def person(age: int, income: int, answer: str, because: str) -> dict:
    facts = {"age": age, "annual_family_income_inr": income, "gender": "female"}
    return {"who": f"A woman of {age}", "facts": facts, "answer": answer, "because": because}


PEOPLE = {
    "people": [
        person(70, 50_000, "yes", AGE["clause"]),
        person(59, 50_000, "no", AGE["clause"]),
        person(60, 120_000, "yes", AGE["clause"]),
        person(70, 130_000, "no", INCOME["clause"]),
    ]
}


def by_the_page(prompt: str) -> dict:
    """A judge who is always right about PAGE."""
    said = []
    for n, line in re.findall(r"- family (\d+): (\{.*\})", prompt):
        facts = json.loads(line)
        old, poor = facts["age"] >= 60, facts["annual_family_income_inr"] <= 120_000
        because = (INCOME if old and not poor else AGE)["clause"]
        said.append(
            {"family": int(n), "answer": "yes" if old and poor else "no", "because": because}
        )
    return {"judgements": said}


class Script:
    """Answers in order, and remembers what each agent was told. Made-up
    families are judged by the page unless a test brings its own judge."""

    def __init__(self, judge=by_the_page, **answers: list) -> None:
        self.judge = judge
        self.answers = {role: iter(said) for role, said in answers.items()}
        self.asked: list[tuple[str, str]] = []

    def complete(self, role: str, scheme_id: str, prompt: str) -> str:
        self.asked.append((role, prompt))
        if "A program made up these families" in prompt:
            return json.dumps(self.judge(prompt))
        return json.dumps(next(self.answers[role]))

    def told(self, role: str) -> str:
        return "\n".join(prompt for who, prompt in self.asked if who == role)


def changed(rule: dict, **parts) -> dict:
    return rule | parts


def problems(draft: dict) -> str:
    return "\n".join(problems_with(Draft.model_validate(draft), PAGE))


# What code can prove


def test_a_faithful_draft_has_no_problems():
    assert problems(GOOD) == ""


def test_an_invented_quote_is_caught():
    made_up = changed(AGE, clause="Applicants aged sixty and over will be preferred.")
    assert "this quote is not on the page" in problems(GOOD | {"rules": [made_up, INCOME]})


def test_a_wrong_limit_is_caught_even_under_a_true_quote():
    wrong = changed(INCOME, when={"field": "annual_family_income_inr", "op": "lte", "value": 12000})
    assert "12000 is not in the sentence" in problems(GOOD | {"rules": [AGE, wrong]})


def test_a_relaxed_age_limit_is_understood():
    page = PAGE.model_copy(deep=True)
    clause = "Age must be below 40 years, with a relaxation of 5 years for SC candidates."
    page.sections["eligibility"] = clause
    rule = changed(AGE, clause=clause, when={"field": "age", "op": "lt", "value": 45})
    assert problems_with(Draft.model_validate({"rules": [rule]}), page) == []


def test_a_dropped_condition_is_caught_unless_it_is_left_out_openly():
    silent = {"rules": [AGE, INCOME]}
    assert "tractor" in problems(silent)
    said = silent | {"left_out": [{"sentence": TRACTOR["clause"], "reason": "a repeat"}]}
    assert problems(said) == ""


def test_alternatives_split_into_separate_rules_are_caught():
    def caste(value: str) -> dict:
        return changed(AGE, id=value, when={"field": "social_category", "op": "eq", "value": value})

    assert "nobody can pass" in problems(GOOD | {"rules": [caste("sc"), caste("st"), INCOME]})


@pytest.mark.parametrize(
    "when",
    [
        {"field": "owns_tractor", "op": "eq", "value": True},
        {"field": "gender", "op": "eq", "value": "woman"},
        {"field": "has_bpl_card", "op": "eq", "value": 1},
    ],
)
def test_facts_and_values_the_site_does_not_have_never_reach_the_engine(when):
    draft = Draft.model_validate(GOOD | {"rules": [AGE, INCOME, changed(AGE, id="bad", when=when)]})
    scheme, found = build(draft, PAGE)
    assert found
    assert [rule.id for rule in scheme.rules] == ["age", "income"]


def test_caste_and_study_are_asked_the_way_the_site_asks_them():
    when = {
        "any_of": [
            {"field": "social_category", "op": "eq", "value": ["obc", "minority"]},
            {"field": "study_level", "op": "eq", "value": "degree"},
        ]
    }
    scheme, _ = build(Draft.model_validate({"rules": [changed(AGE, when=when)]}), PAGE)
    group, study = scheme.rules[0].when.any
    assert [leaf.field for leaf in group.any] == ["caste_group", "social_category"]
    assert [leaf.field for leaf in study.all] == ["is_student", "study_level"]


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        ("₹1,20,000 a year", 120_000),
        ("Rs. 2.5 lakh", 250_000),
        ("sixty years", 60),
        ("two lakh", 200_000),
    ],
)
def test_indian_numbers_are_read(text, expected):
    assert expected in numbers(text)


def test_quotes_match_through_bullets_and_links_but_not_through_changed_words():
    assert on_page("the applicant must be  60 years of age, or above", PAGE)
    assert not on_page("The applicant must be 65 years of age or above.", PAGE)
    assert not on_page("", PAGE)
    assert same_sentence("must not own a tractor.", TRACTOR["clause"])
    assert not same_sentence(AGE["clause"], INCOME["clause"])
    assert len(conditions(PAGE)) == 3


def test_a_test_person_needs_known_facts_and_a_true_quote():
    odd = Person.model_validate(person(70, 1, "yes", "Everyone gets it.") | {"facts": {"tall": 1}})
    assert len(problems_with_person(odd, PAGE)) == 2


# The loop


def test_the_tester_never_hears_about_the_rules():
    ask_text = "Is this the question only a rule would contain?"
    model = Script(
        drafter=[GOOD | {"rules": [changed(AGE, ask=ask_text), INCOME]}], tester=[PEOPLE]
    )
    run_pipeline(PAGE, model)
    assert ask_text not in model.told("tester")


def test_a_good_draft_goes_straight_through():
    run = run_pipeline(PAGE, Script(drafter=[GOOD], tester=[PEOPLE]))
    assert run["revisions"] == 0
    assert run["hidden"] == [3, 4]
    assert needs_attention(run) == []
    assert "agree with the tester" in report(run)


def test_code_sends_a_bad_draft_back_before_anyone_tests_it():
    bad = GOOD | {"rules": [changed(AGE, clause="Older people are welcome here."), INCOME]}
    model = Script(drafter=[bad, {"draft": GOOD}], tester=[PEOPLE])
    run = run_pipeline(PAGE, model)
    assert [role for role, _ in model.asked] == ["drafter", "drafter", "tester", "tester"]
    assert run["first"] != run["draft"]
    assert needs_attention(run) == []


def test_a_disagreement_goes_back_to_the_drafter_who_corrects_the_rule():
    # 59 stands "below 60" to the number check; only a person of 59 shows the fault.
    loose = changed(AGE, when={"field": "age", "op": "gte", "value": 59})
    model = Script(drafter=[GOOD | {"rules": [loose, INCOME]}, {"draft": GOOD}], tester=[PEOPLE])
    run = run_pipeline(PAGE, model)
    assert run["revisions"] == 1
    assert "A woman of 59" in model.told("drafter")
    assert needs_attention(run) == []


def test_the_drafter_never_hears_about_the_people_held_back():
    loose = changed(AGE, when={"field": "age", "op": "gte", "value": 59})
    strict = changed(
        INCOME, when={"field": "annual_family_income_inr", "op": "lt", "value": 120000}
    )
    model = Script(
        lambda prompt: {"judgements": []},
        drafter=[GOOD | {"rules": [loose, strict]}, {"draft": GOOD | {"rules": [AGE, strict]}}],
        tester=[PEOPLE],
    )
    run = run_pipeline(PAGE, model)
    assert "A woman of 60" not in model.told("drafter")
    assert needs_attention(run) == ["held-back person 3 should be yes, refused"]


def test_a_dispute_is_settled_by_a_person_not_by_the_agents():
    wrong = PEOPLE["people"][1] | {"answer": "yes"}
    people = {"people": [wrong, PEOPLE["people"][3]]}
    dispute = {"person": 1, "reason": "The page says 60 or above."}
    other = {"person": 2, "reason": "Nobody asked about this one."}
    model = Script(drafter=[GOOD, {"draft": GOOD, "disputes": [dispute, other]}], tester=[people])
    run = run_pipeline(PAGE, model)
    assert needs_attention(run) == ["the drafter disputes person 1: The page says 60 or above."]


def test_agents_that_cannot_agree_stop_and_say_so():
    bad = GOOD | {"rules": [changed(AGE, clause="Older people are welcome here."), INCOME]}
    model = Script(drafter=[bad, *[{"draft": bad}] * MAX_REVISIONS], tester=[PEOPLE])
    run = run_pipeline(PAGE, model)
    assert run["revisions"] == MAX_REVISIONS
    assert any("not on the page" in line for line in needs_attention(run))


def test_people_that_do_not_fit_are_asked_for_again_and_then_dropped():
    odd = PEOPLE["people"][0] | {"because": "Everyone in the village gets it."}
    people = {"people": [odd, *PEOPLE["people"][1:]]}
    run = run_pipeline(PAGE, Script(drafter=[GOOD], tester=[people, people]))
    assert [p.who for p in run["people"]][:4].count("A woman of 70") == 1


def test_a_rule_that_can_never_be_decided_is_caught():
    girl = changed(AGE, id="girl", when={"field": "daughter_age", "op": "lte", "value": 60})
    assert "daughter_age does not apply" in problems(GOOD | {"rules": [AGE, INCOME, girl]})


def test_probing_finds_the_loose_branch_nobody_thought_of():
    # The tester's own four people are all women, so none of them shows this.
    town_man = {
        "all_of": [
            {"field": "gender", "op": "eq", "value": "male"},
            {"field": "area", "op": "eq", "value": "urban"},
        ]
    }
    loose = GOOD | {"rules": [changed(AGE, when={"any_of": [AGE["when"], town_man]}), INCOME]}
    model = Script(drafter=[loose, {"draft": GOOD}], tester=[PEOPLE])
    run = run_pipeline(PAGE, model)
    assert run["revisions"] == 1
    assert "A made-up family" in model.told("drafter")
    assert run["draft"] == Draft.model_validate(GOOD)
    assert needs_attention(run) == []


def test_probes_stand_on_the_limits_with_nothing_beside_the_point():
    scheme, _ = build(Draft.model_validate(GOOD), PAGE)
    found = probes(scheme, "Bihar", [])
    assert {59, 60} <= {f["age"] for f in found}
    assert 120_000 in {f["annual_family_income_inr"] for f in found}
    assert all(decides(scheme, f) for f in found)
    assert all("has_lpg_connection" not in f for f in found)


def test_a_judge_who_is_unsure_or_misquotes_settles_nothing():
    def judge(prompt: str) -> dict:
        return {
            "judgements": [
                {"family": 1, "answer": "unsure"},
                {"family": 2, "answer": "no", "because": "Not on this page at all."},
                {"family": 99, "answer": "no", "because": AGE["clause"]},
            ]
        }

    run = run_pipeline(PAGE, Script(judge, drafter=[GOOD], tester=[PEOPLE]))
    assert len(run["people"]) == 4
    assert needs_attention(run) == []


def test_every_made_up_family_is_one_the_site_could_meet():
    rng = random.Random(1)
    for _ in range(500):
        facts = family(rng, "Bihar")
        assert (
            problems_with_person(
                Person(who="", facts=facts, answer="yes", because=AGE["clause"]), PAGE
            )
            == []
        )
        assert facts.get("daughter_age", 0) < facts["age"]


def test_a_refusal_counts_as_warned_only_when_its_own_sentence_is_shown():
    scheme, _ = build(Draft.model_validate(GOOD), PAGE)
    facts = {"age": 70, "annual_family_income_inr": 1}
    assert outcome(scheme, facts, "no", TRACTOR["clause"]) == "warned"
    assert outcome(scheme, facts, "no", AGE["clause"]) == "wrong_yes"


# Models and recordings


def test_an_answer_that_does_not_fit_goes_back_with_the_error():
    model = Script(tester=[{"people": []}, PEOPLE])
    assert len(ask(model, "tester", "demo", "Write people.", People).people) == 4
    assert "did not fit" in model.asked[1][1]


def test_a_recorded_run_stops_at_an_unanswered_question(tmp_path):
    answers, pending = tmp_path / "answers", tmp_path / "pending"
    with pytest.raises(Waiting):
        run_pipeline(PAGE, Recorded(answers, pending))
    question = next(pending.rglob("*.md"))
    assert prompts.draft_prompt(PAGE) in question.read_text(encoding="utf-8")
    answer = answers / "demo" / f"{question.stem}.json"
    answer.parent.mkdir(parents=True)
    answer.write_text(json.dumps(GOOD), encoding="utf-8")
    with pytest.raises(Waiting, match="tester"):
        run_pipeline(PAGE, Recorded(answers, pending))


# From a draft to the live rules


@pytest.fixture
def proposal(tmp_path):
    scheme, _ = build(Draft.model_validate(GOOD), PAGE)
    path = tmp_path / "demo.yaml"
    path.write_text(as_yaml(scheme), encoding="utf-8")
    return path


def _answering(monkeypatch, *answers: str) -> None:
    said = iter(answers)
    monkeypatch.setattr("sys.stdin.isatty", lambda: True, raising=False)
    monkeypatch.setattr("builtins.input", lambda _: next(said))


def test_only_a_person_at_a_terminal_can_make_rules_live(proposal, tmp_path, monkeypatch):
    monkeypatch.setattr("sys.stdin.isatty", lambda: False, raising=False)
    with pytest.raises(SystemExit, match="person"):
        review(proposal, tmp_path)


def test_one_no_changes_nothing(proposal, tmp_path, monkeypatch):
    live = tmp_path / "live"
    live.mkdir()
    _answering(monkeypatch, "y", "n")
    assert not review(proposal, live)
    assert proposal.exists()
    assert list(live.iterdir()) == []


def test_rules_a_person_agreed_to_go_live_as_read(proposal, tmp_path, monkeypatch):
    import yaml

    live = tmp_path / "live"
    live.mkdir()
    _answering(monkeypatch, "y", "y", "y")
    assert review(proposal, live)
    scheme = SchemeRules.model_validate(yaml.safe_load((live / "demo.yaml").read_text("utf-8")))
    assert scheme.read_by_a_person
    assert [c.review_status for c in scheme.checks] == ["verified"]

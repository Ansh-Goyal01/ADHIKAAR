"""The labelled cases, scored against the rules alone — no LLM, no network."""

from evals.metrics import summarize
from evals.run_rules_only import run


def test_no_wrong_yes_and_no_wrong_no_on_the_labelled_cases():
    outcomes = run()
    wrong = [f"{o.case_id}/{o.scheme_id}: {o.gold} -> {o.pred}" for o in outcomes if o.outcome in ("fp", "fn")]
    assert not wrong, wrong


def test_the_engine_rarely_has_to_ask_again():
    summary = summarize(run())
    assert summary["pairs"] == 126
    assert summary["abstained"] <= 4

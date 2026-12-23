"""The labelled cases, scored against the rules alone — no LLM, no network."""

import json

from evals.metrics import summarize
from evals.run_rules_only import SITE_OUT, run, site_summary


def test_no_wrong_yes_and_no_wrong_no_on_the_labelled_cases():
    outcomes = run()
    wrong = [f"{o.case_id}/{o.scheme_id}: {o.gold} -> {o.pred}" for o in outcomes if o.outcome in ("fp", "fn")]
    assert not wrong, wrong


def test_the_engine_rarely_has_to_ask_again():
    summary = summarize(run())
    assert summary["pairs"] == 126
    assert summary["abstained"] <= 4


def test_the_figures_on_the_site_are_these_figures():
    stored = json.loads(SITE_OUT.read_text(encoding="utf-8"))
    assert stored == site_summary(run()), "run: python -m evals.run_rules_only --write"

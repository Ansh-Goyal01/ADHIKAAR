"""The rules, tried on people written by testers who never saw them."""

import json

from app.rules.loader import load_all_rules
from evals.run_blind import SITE_OUT, cases, outcome


def test_nobody_is_told_a_wrong_yes_or_a_wrong_no():
    rules = load_all_rules()
    wrong = [
        (case["case_id"], case["scheme_id"], result)
        for case in cases()
        if (result := outcome(case, rules)) in ("wrong_yes", "wrong_no")
    ]
    assert wrong == []


def test_every_scheme_has_someone_who_should_get_it():
    helped = {case["scheme_id"] for case in cases() if case["answer"] == "yes"}
    assert helped == {case["scheme_id"] for case in cases()}


def test_the_figures_on_the_site_are_the_measurement():
    rules = load_all_rules()
    results = [outcome(case, rules) for case in cases()]
    site = json.loads(SITE_OUT.read_text(encoding="utf-8"))
    assert site["people"] == len(results)
    for name in ("right", "warned", "undecided", "wrong_yes", "wrong_no"):
        assert site[name] == results.count(name), name

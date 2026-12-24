"""Score the rules on people written without seeing them: python -m evals.run_blind

evals/blind_cases.jsonl was written by AI testers that were given only the
official text and the list of questions, never a rule of this project. For each
scheme there is someone who should get it and someone the text refuses.

A "no" counts as right when the site refuses, and as `warned` when the site says
"likely" but shows the very condition that person fails as something to confirm
first (`warned_by` names the line). Anything else is wrong.
"""

import argparse
import json
from collections import Counter
from pathlib import Path
from typing import Literal, get_args

from app.agent.state import UserProfile
from app.rules.engine import evaluate_scheme
from app.rules.loader import load_all_rules

HERE = Path(__file__).parent
CASES = HERE / "blind_cases.jsonl"
SITE_OUT = HERE.parents[1] / "frontend" / "lib" / "data" / "blind-eval.json"
Outcome = Literal["right", "warned", "undecided", "wrong_yes", "wrong_no"]

# What a visitor who left it out would have answered: no, none, nothing.
_NOTHING = {
    name: False
    for name, field in UserProfile.model_fields.items()
    if bool in get_args(field.annotation)
} | {
    "has_bank_account": True,
    "has_land_ownership_or_tenure_docs": True,
    "disability_percent": 0,
    "number_of_children": 0,
    "earlier_children": 0,
    "house_type": "kutcha",
}
_WORK = {
    "is_farmer": "farmer",
    "is_daily_wage": "daily wage",
    "is_self_employed": "self employed",
    "is_student": "student",
    "is_unemployed": "unemployed",
}
_CASTES = ("general", "sc", "st", "obc", "ews", "dnt")


def person(facts: dict) -> UserProfile:
    """Every question answered, the way the website's own answers fit together."""
    p = _NOTHING | facts
    if "caste_group" not in facts:
        p["caste_group"] = p["social_category"] if p["social_category"] in _CASTES else "general"
    if "is_post_matric_student" not in facts:
        del p["is_post_matric_student"]  # follows from study_level
    p["is_student"] = facts.get("is_student", "study_level" in facts)
    p["is_farmer"] = facts.get("is_farmer", p["is_farmer_with_land"])
    p["has_daughter"] = facts.get("has_daughter", "daughter_age" in facts)
    if p["has_daughter"] or p["child_lost_parent"]:
        p["number_of_children"] = p["number_of_children"] or 1
    if p["family_owns_pucca_house"] and "house_type" not in facts:
        p["house_type"] = "pucca"
    p.setdefault("occupation", next((w for f, w in _WORK.items() if p.get(f)), "other"))
    return UserProfile.model_validate(p)


def outcome(case: dict, rules: dict) -> Outcome:
    verdict = evaluate_scheme(rules[case["scheme_id"]], person(case["facts"]))
    if verdict.verdict == "need_more_info":
        return "undecided"
    fits = verdict.verdict in ("eligible", "likely_eligible")
    if fits == (case["answer"] == "yes"):
        return "right"
    if not fits:
        return "wrong_no"
    shown = {step.rule_id for step in verdict.confirmation_items}
    return "warned" if case.get("warned_by") in shown else "wrong_yes"


def cases() -> list[dict]:
    return [json.loads(x) for x in CASES.read_text(encoding="utf-8").splitlines() if x.strip()]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="update the figures on the site")
    args = parser.parse_args()
    rules = load_all_rules()
    rows = [(case, outcome(case, rules)) for case in cases()]
    count = Counter(result for _, result in rows)
    summary = {
        "people": len(rows),
        "schemes": len({case["scheme_id"] for case, _ in rows}),
        **{name: count[name] for name in get_args(Outcome)},
    }
    if args.write:
        SITE_OUT.write_text(json.dumps(summary, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))
    for case, result in rows:
        if result not in ("right", "warned"):
            print(f"{result:9} {case['case_id']} {case['scheme_id']}: {case['who']}")


if __name__ == "__main__":
    main()

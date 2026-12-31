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
from functools import lru_cache
from pathlib import Path
from typing import get_args

from app.pipeline.compare import Outcome, profile
from app.rules.engine import evaluate_scheme
from app.rules.loader import load_all_rules

HERE = Path(__file__).parent
CASES = HERE / "blind_cases.jsonl"
SITE_OUT = HERE.parents[1] / "frontend" / "lib" / "data" / "blind-eval.json"


def outcome(case: dict, rules: dict) -> Outcome:
    verdict = evaluate_scheme(rules[case["scheme_id"]], profile(case["facts"]))
    if verdict.verdict == "need_more_info":
        return "undecided"
    fits = verdict.verdict in ("eligible", "likely_eligible")
    if fits == (case["answer"] == "yes"):
        return "right"
    if not fits:
        return "wrong_no"
    shown = {step.rule_id for step in verdict.confirmation_items}
    return "warned" if case.get("warned_by") in shown else "wrong_yes"


@lru_cache(maxsize=1)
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

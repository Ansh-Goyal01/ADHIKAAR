"""Score the rules engine alone: python -m evals.run_rules_only

`run_eval` measures the whole pipeline, so it needs an LLM key and mixes two
kinds of mistake: misreading what a person wrote, and misjudging the facts.
Here a person's facts were typed in by hand from each case's message
(evals/profiles.jsonl), so what is measured is the rules. No network, no key,
about a tenth of a second — it runs on every commit.
"""

import argparse
import json
from pathlib import Path

from app.agent.state import UserProfile
from app.rules.engine import evaluate_scheme
from app.rules.loader import load_all_rules
from evals.metrics import PairOutcome, score_case, summarize

HERE = Path(__file__).parent
# Shown on the site's "How it works" page, so the claim there is the measurement.
SITE_OUT = HERE.parents[1] / "frontend" / "lib" / "data" / "rules-eval.json"


def _rows(name: str) -> list[dict]:
    text = (HERE / name).read_text(encoding="utf-8")
    return [json.loads(line) for line in text.splitlines() if line.strip()]


def run(datasets: tuple[str, ...] = ("dataset.jsonl", "heldout.jsonl")) -> list[PairOutcome]:
    profiles = {row["case_id"]: UserProfile(**row["profile"]) for row in _rows("profiles.jsonl")}
    rules = load_all_rules()
    outcomes: list[PairOutcome] = []
    for case in (row for name in datasets for row in _rows(name)):
        profile = profiles[case["case_id"]]
        predicted = {sid: evaluate_scheme(r, profile).verdict for sid, r in rules.items()}
        outcomes.extend(score_case(case["case_id"], case["gold"], predicted))
    return outcomes


def site_summary(outcomes: list[PairOutcome]) -> dict[str, int]:
    summary = summarize(outcomes)
    return {
        "people": len(_rows("profiles.jsonl")),
        "checks": summary["pairs"],
        "wrong_yes": summary["false_positives"],
        "wrong_no": summary["false_negatives"],
        "undecided": summary["abstained"],
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="update the figures on the site")
    args = parser.parse_args()
    outcomes = run()
    if args.write:
        SITE_OUT.write_text(json.dumps(site_summary(outcomes), indent=1) + "\n", encoding="utf-8")
    print(json.dumps(summarize(outcomes), indent=2))
    for o in outcomes:
        if o.outcome != "correct":
            print(f"{o.outcome:8} {o.case_id} / {o.scheme_id}: expected {o.gold}, got {o.pred}")


if __name__ == "__main__":
    main()

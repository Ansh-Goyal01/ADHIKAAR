"""How good are the agents alone? python -m evals.run_pipeline

Twenty-four schemes, drawn at random from those in blind_cases.jsonl, go through
app.pipeline from nothing but their official page. Their rules are then compared
with the live ones, which a person has read, on a thousand made-up families per
scheme, and tried on the people of blind_cases.jsonl. The agents see neither.
The first draft is scored too: the difference is what the loop is worth.

The prompts and checks were written while looking at thirty other schemes
(DEVELOPMENT), which are left out here, and were not touched after these runs.

The live rules are not the page. Some follow a newer limit than the page states,
and no agent reading the page can know that, so 100% is out of reach.

The model's answers are kept in evals/pipeline_answers/, so this needs no key
and always gives the same figures. After a change to a prompt or a check the
affected runs stop at a new question, which is written to --pending.
"""

import argparse
import json
import random
from collections import Counter
from pathlib import Path
from typing import get_args

from app.ingestion.corpus import load_corpus
from app.pipeline.checks import build, problems_with
from app.pipeline.compare import Outcome, outcome, profile
from app.pipeline.families import family, near
from app.pipeline.graph import MADE_UP, Run, judge, needs_attention, run_pipeline
from app.pipeline.llm import Recorded, Waiting
from app.pipeline.report import report
from app.rules.engine import SchemeRules, evaluate_scheme
from app.rules.loader import load_all_rules
from evals.run_blind import cases

HERE = Path(__file__).parent
ANSWERS = HERE / "pipeline_answers"
RESULT = HERE / "results" / "pipeline.json"
SAMPLE, SEED = 24, 2027
FAMILIES = 1000
DEVELOPMENT = {
    "aavy", "acandabc", "cmmfi", "cmpsmp", "daps",
    "ddssy", "deisrs", "doctoral-fellowship", "ioap", "iu-sss-ner",
    "klp", "lbssf-els", "mgnrega", "mpppy", "mssp-oai",
    "nfos", "nhdpsc", "nsat", "oap", "pm-poshan",
    "pmms", "pmsswcapfar", "rmewf-faocesm", "sara", "sbssps",
    "smile", "spy", "suman", "uwps", "wdenp",
}  # fmt: skip


def sample() -> list[str]:
    schemes = sorted({case["scheme_id"] for case in cases()} - DEVELOPMENT)
    return sorted(random.Random(SEED).sample(schemes, SAMPLE))


def _on_people(runs: list[Run], which: str) -> dict[str, int]:
    count: Counter[str] = Counter()
    for run in runs:
        scheme, _ = build(run[which], run["doc"])
        for case in cases():
            if case["scheme_id"] == run["doc"].scheme_id:
                given = case["facts"], case["answer"], case["because"]
                count[outcome(scheme, *given) if scheme else "undecided"] += 1
    return {name: count[name] for name in get_args(Outcome)}


def someone(scheme_id: str, rng: random.Random, n: int) -> dict:
    """Every other family is close to someone who should get the scheme."""
    known = [c["facts"] for c in cases() if c["scheme_id"] == scheme_id and c["answer"] == "yes"]
    seed = known[n % len(known)]
    facts = near(rng, seed, seed["state"]) if n % 2 else family(rng, seed["state"])
    # The site asks one question for all three.
    farms = facts.get("is_farmer_with_land") or facts.get("cultivates_crops")
    return facts | {"is_farmer": True} if farms else facts


def against(live: SchemeRules, scheme: SchemeRules, facts: dict) -> Outcome:
    """The agents' answer, with the live rules' answer as the right one."""
    truth = evaluate_scheme(live, profile(facts))
    if truth.verdict != "not_eligible":
        return outcome(scheme, facts, "yes", "")
    refused_by = [f.clause for f in truth.findings if f.status in ("failed", "excluded")]
    found = {outcome(scheme, facts, "no", clause) for clause in refused_by}
    return "warned" if "warned" in found else found.pop()


def _on_families(runs: list[Run], which: str) -> tuple[dict[str, float], int]:
    """Percent of families per outcome, and the schemes with no wrong answer."""
    count: Counter[str] = Counter()
    clean = 0
    for run in runs:
        scheme_id = run["doc"].scheme_id
        live, (scheme, _) = load_all_rules()[scheme_id], build(run[which], run["doc"])
        rng = random.Random(scheme_id)
        here: Counter[str] = Counter()
        for n in range(FAMILIES):
            facts = someone(scheme_id, rng, n)
            here[against(live, scheme, facts) if scheme else "undecided"] += 1
        clean += here["right"] + here["warned"] == FAMILIES
        count += here
    total = sum(count.values()) or 1
    return {name: round(100 * count[name] / total, 1) for name in get_args(Outcome)}, clean


def _held_back(runs: list[Run]) -> dict[str, int]:
    count = Counter(
        judge(run["scheme"], run["people"][n - 1])
        for run in runs
        if run["scheme"]
        for n in run["hidden"]
    )
    return {name: count[name] for name in get_args(Outcome)}


def _judge(runs: list[Run]) -> dict[str, int]:
    """The tester's word on made-up families, beside the live rules."""
    count: Counter[str] = Counter()
    for run in runs:
        live = load_all_rules()[run["doc"].scheme_id]
        for person in run.get("people", []):
            if person.who == MADE_UP:
                refused = evaluate_scheme(live, profile(person.facts)).verdict == "not_eligible"
                count["agrees" if refused == (person.answer == "no") else "differs"] += 1
    return dict(count)


def measure(runs: list[Run]) -> dict:
    versions = {}
    for name, which in (("first_draft", "first"), ("after_the_loop", "draft")):
        families, clean = _on_families(runs, which)
        versions[name] = {
            "families_percent": families,
            "schemes_without_a_wrong_answer": clean,
            "people": _on_people(runs, which),
        }
    return {
        "schemes": len(runs),
        "families": len(runs) * FAMILIES,
        **versions,
        "held_back_people": _held_back(runs),
        "judge_and_live_rules": _judge(runs),
        "problems_found_by_code": sum(len(problems_with(run["first"], run["doc"])) for run in runs),
        "revisions": sum(run["revisions"] for run in runs),
        "disputed_people": sum(len(run["disputes"]) for run in runs),
        "ready_to_read": sum(not needs_attention(run) for run in runs),
    }


def run_all(model: Recorded) -> tuple[list[Run], list[str]]:
    corpus = {doc.scheme_id: doc for doc in load_corpus()}
    runs, waiting = [], []
    for scheme_id in sample():
        try:
            runs.append(run_pipeline(corpus[scheme_id], model))
        except Waiting as question:
            waiting.append(str(question))
    return runs, waiting


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pending", type=Path, help="where to write unanswered questions")
    parser.add_argument("--reports", type=Path, help="write one report per scheme here")
    parser.add_argument("--write", action="store_true", help=f"update {RESULT.name}")
    args = parser.parse_args()
    runs, waiting = run_all(Recorded(ANSWERS, args.pending))
    for name in waiting:
        print("waiting for", name)
    if args.reports:
        args.reports.mkdir(parents=True, exist_ok=True)
        for run in runs:
            name = f"{run['doc'].scheme_id}.md"
            (args.reports / name).write_text(report(run), encoding="utf-8")
    result = measure(runs)
    print(json.dumps(result, indent=2))
    if args.write and not waiting:
        RESULT.write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")
    return len(waiting)


if __name__ == "__main__":
    raise SystemExit(main())

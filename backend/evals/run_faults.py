"""What would the pipeline catch if a draft were bad? python -m evals.run_faults

Plants one fault at a time in rules a person has read, and asks each net if it
notices: the code checks, the testers' people (blind_cases.jsonl), and the
families made by app.pipeline.probe. Those families are judged here by the
untouched rules, so this measures whether the right question gets asked, not
whether a model answers it correctly.

A planted fault counts only if it changes the answer for at least one of a
thousand families, or changes a quote.
"""

import argparse
import json
import random
from collections import Counter, defaultdict
from collections.abc import Callable
from pathlib import Path

from app.extraction.propose import ConditionDraft
from app.ingestion.corpus import load_corpus
from app.pipeline.checks import home_state, leaves, problems_with
from app.pipeline.compare import outcome
from app.pipeline.models import Draft, DraftCheck, DraftRule
from app.pipeline.probe import probes
from app.rules.engine import Condition, SchemeRules
from app.rules.loader import load_all_rules
from evals.run_blind import cases
from evals.run_pipeline import against, someone

RESULT = Path(__file__).parent / "results" / "faults.json"
SCHEMES, SEED = 100, 2026
WRONG = ("wrong_yes", "wrong_no", "undecided")
_FLIPPED = {"gte": "lt", "lt": "gte", "lte": "gt", "gt": "lte"}
_EDGE = {"gte": "gt", "gt": "gte", "lte": "lt", "lt": "lte"}

Fault = Callable[[SchemeRules, random.Random], bool]


def _limits(scheme: SchemeRules) -> list[Condition]:
    found = [leaf for rule in scheme.rules for leaf in leaves(rule.when)]
    return [x for x in found if type(x.value) is int and x.value > 1 and x.op in _EDGE]


def _groups(scheme: SchemeRules) -> list[Condition]:
    def walk(c: Condition) -> list[Condition]:
        children = c.any or c.all or []
        return ([c] if len(children) > 1 else []) + [g for x in children for g in walk(x)]

    return [g for rule in scheme.rules for g in walk(rule.when)]


def limit_moved(s: SchemeRules, rng: random.Random) -> bool:
    if found := _limits(s):
        leaf = rng.choice(found)
        leaf.value = round(leaf.value * rng.choice([0.5, 0.8, 1.25, 2]))
    return bool(found)


def edge_moved(s: SchemeRules, rng: random.Random) -> bool:
    if found := _limits(s):
        leaf = rng.choice(found)
        leaf.op = _EDGE[leaf.op]
    return bool(found)


def comparison_flipped(s: SchemeRules, rng: random.Random) -> bool:
    if found := _limits(s):
        leaf = rng.choice(found)
        leaf.op = _FLIPPED[leaf.op]
    return bool(found)


def rule_dropped(s: SchemeRules, rng: random.Random) -> bool:
    if len(s.rules) > 1:
        s.rules.remove(rng.choice(s.rules))
        return True
    return False


def alternative_dropped(s: SchemeRules, rng: random.Random) -> bool:
    if found := [g for g in _groups(s) if g.any]:
        group = rng.choice(found)
        group.any.remove(rng.choice(group.any))
    return bool(found)


def alternative_too_wide(s: SchemeRules, rng: random.Random) -> bool:
    """ "Widows" becomes "widows, or any woman"."""
    rule = rng.choice([r for r in s.rules if r.kind == "require"])
    loose = rng.choice([("gender", "female"), ("area", "rural"), ("has_bpl_card", True)])
    extra = Condition(field=loose[0], op="eq", value=loose[1])
    rule.when = Condition(any=[rule.when, extra])
    return True


def and_or_swapped(s: SchemeRules, rng: random.Random) -> bool:
    if found := _groups(s):
        group = rng.choice(found)
        group.any, group.all = group.all, group.any
    return bool(found)


def refusal_reversed(s: SchemeRules, rng: random.Random) -> bool:
    rule = rng.choice(s.rules)
    rule.kind = "exclude" if rule.kind == "require" else "require"
    return True


def quote_changed(s: SchemeRules, rng: random.Random) -> bool:
    rule = rng.choice(s.rules)
    words = rule.clause.split()
    words[rng.randrange(len(words))] = "preferably"
    rule.clause = " ".join(words)
    return True


FAULTS: list[Fault] = [
    limit_moved, edge_moved, comparison_flipped, rule_dropped, alternative_dropped,
    alternative_too_wide, and_or_swapped, refusal_reversed, quote_changed,
]  # fmt: skip


def _as_draft(scheme: SchemeRules) -> Draft:
    def back(c: Condition) -> ConditionDraft:
        if c.any or c.all:
            parts = [back(x) for x in c.any or c.all]
            return ConditionDraft(any_of=parts) if c.any else ConditionDraft(all_of=parts)
        return ConditionDraft(field=c.field, op=c.op, value=c.value)

    keep = {"id", "kind", "clause", "ask", "if_unknown", "confirm_text"}
    return Draft(
        rules=[DraftRule(**r.model_dump(include=keep), when=back(r.when)) for r in scheme.rules],
        checks=[DraftCheck(id=c.id, text=c.text, clause=c.clause) for c in scheme.checks],
    )


def _differs(live: SchemeRules, bad: SchemeRules, families: list[dict]) -> bool:
    return any(against(live, bad, facts) in WRONG for facts in families)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help=f"update {RESULT.name}")
    args = parser.parse_args()
    corpus = {doc.scheme_id: doc for doc in load_corpus()}
    rng = random.Random(SEED)
    ids = sorted({case["scheme_id"] for case in cases()})
    caught: dict[str, Counter[str]] = defaultdict(Counter)
    for scheme_id in rng.sample(ids, SCHEMES):
        live, doc = load_all_rules()[scheme_id], corpus[scheme_id]
        people = [c for c in cases() if c["scheme_id"] == scheme_id]
        families = [someone(scheme_id, rng, n) for n in range(1000)]
        before = set(problems_with(_as_draft(live), doc))
        for fault in FAULTS:
            bad = live.model_copy(deep=True)
            if not fault(bad, rng):
                continue
            if fault is not quote_changed and not _differs(live, bad, families):
                continue
            by_code = bool(set(problems_with(_as_draft(bad), doc)) - before)
            by_people = any(
                outcome(bad, c["facts"], c["answer"], c["because"]) in WRONG
                and outcome(live, c["facts"], c["answer"], c["because"]) not in WRONG
                for c in people
            )
            seeds = [c["facts"] for c in people if c["answer"] == "yes"][:1]
            by_probes = _differs(live, bad, probes(bad, home_state(live), seeds))
            for name in (fault.__name__, "all"):
                caught[name] += Counter(
                    planted=1, code=by_code, people=by_people, probes=by_probes,
                    any=by_code or by_people or by_probes,
                )  # fmt: skip
    nets = ("code", "people", "probes", "any")
    result = {name: {k: n[k] for k in ("planted", *nets)} for name, n in caught.items()}
    if args.write:
        RESULT.write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")
    print(f"{'fault':22}planted  code  people  probes  any")
    for name, n in result.items():
        shown = [f"{100 * n[k] / n['planted']:5.0f}%" for k in nets]
        print(f"{name:22}{n['planted']:5}  {'  '.join(shown)}")


if __name__ == "__main__":
    main()

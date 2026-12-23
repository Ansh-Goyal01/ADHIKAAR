"""Generate the cases that hold the two rules engines together.

The website runs the rules in the browser (frontend/lib/engine); this package
runs them in Python for evaluation and rule authoring. Both must agree on every
person. This writes a few hundred profiles with the Python engine's answers;
the frontend tests replay them, and a backend test fails if the file is stale.

  cd backend && uv run python ../scripts/generate_parity_fixtures.py
"""

import json
import random
import sys
from pathlib import Path
from typing import get_args

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.agent.state import UserProfile  # noqa: E402
from app.agent.states import INDIAN_STATES  # noqa: E402
from app.rules.engine import Condition, evaluate_scheme, find_near_miss  # noqa: E402
from app.rules.loader import load_all_rules  # noqa: E402

OUT = ROOT / "frontend" / "tests" / "fixtures" / "engine-parity.json"
HAND_TYPED = ROOT / "backend" / "evals" / "profiles.jsonl"
RANDOM_PROFILES = 240
SEED = 20261223
CODES = {"eligible": "E", "likely_eligible": "L", "need_more_info": "?", "not_eligible": "N"}


def _leaves(condition: Condition) -> list[Condition]:
    children = condition.any or condition.all
    return [leaf for c in children for leaf in _leaves(c)] if children else [condition]


def _domains() -> dict[str, list]:
    """Values worth trying per field: every member of a closed set, and for
    numbers each threshold used by a rule with its neighbours."""
    domains: dict[str, set] = {}
    for scheme in load_all_rules().values():
        conditions = [r.when for r in scheme.rules]
        conditions += [c.skip_when for c in scheme.checks if c.skip_when]
        for leaf in (leaf for c in conditions for leaf in _leaves(c)):
            values = domains.setdefault(leaf.field, set())
            if isinstance(leaf.value, bool):
                values.update((True, False))
            elif isinstance(leaf.value, int):
                values.update(v for v in (leaf.value - 1, leaf.value, leaf.value + 1) if v >= 0)
            else:
                values.add(leaf.value)
    for field in domains:
        for arg in get_args(UserProfile.model_fields[field].annotation):
            domains[field].update(get_args(arg))
    domains["state"] = {"Uttar Pradesh", "Bihar", "Assam", INDIAN_STATES[0]}
    domains["occupation"].update(("farmer", "other"))
    return {field: sorted(values, key=repr) for field, values in sorted(domains.items())}


def profiles() -> list[dict]:
    rng = random.Random(SEED)
    domains = _domains()
    people = [
        json.loads(line)["profile"]
        for line in HAND_TYPED.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    for _ in range(RANDOM_PROFILES):
        known = rng.choice((0.35, 0.6, 0.85, 1.0))
        people.append({f: rng.choice(v) for f, v in domains.items() if rng.random() < known})
    return people


def build() -> dict:
    rules = load_all_rules()
    cases = []
    for facts in profiles():
        profile = UserProfile(**facts)
        verdicts, confirm, near = "", {}, {}
        for sid, scheme in rules.items():
            result = evaluate_scheme(scheme, profile)
            verdicts += CODES[result.verdict]
            if result.verdict == "likely_eligible":
                confirm[sid] = [f"{c.kind}:{c.rule_id}" for c in result.confirmation_items]
            miss = find_near_miss(scheme, result, profile)
            if miss:
                near[sid] = miss.rule_id
        cases.append({"profile": facts, "verdicts": verdicts, "confirm": confirm, "near": near})
    return {"schemes": list(rules), "cases": cases}


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    data = build()
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(data['cases'])} people x {len(data['schemes'])} schemes -> {OUT}")


if __name__ == "__main__":
    main()

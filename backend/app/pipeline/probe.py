"""Find the families that put one condition of the rules to the test.

A rule like "60 or older, or a widow, or a woman" looks fine on the people a
tester thinks of. It fails on a woman of 30. So code looks for families where a
single condition decides the answer (the MC/DC idea from aviation software),
strips every fact that does not matter, and the tester judges them by the page.
"""

import random
from dataclasses import dataclass

from app.pipeline.compare import profile
from app.pipeline.families import Facts, family, near, sensible
from app.rules.engine import Condition, Rule, SchemeRules, evaluate_condition

LIMIT = 8
POOL = 3000
# Always told, so that a family stays a family.
CORE = ("age", "gender", "marital_status", "state", "area", "annual_family_income_inr",
        "social_category")  # fmt: skip

Leaf = tuple[int, ...]  # the way to a condition: rule number, then branch by branch


def _values(condition: Condition, facts, path: Leaf) -> dict[Leaf, bool]:
    children = condition.any or condition.all
    if children:
        return {
            leaf: holds
            for n, child in enumerate(children)
            for leaf, holds in _values(child, facts, (*path, n)).items()
        }
    return {path: evaluate_condition(condition, facts) is True}


def _holds(condition: Condition, values: dict[Leaf, bool], path: Leaf) -> bool:
    if condition.any is not None:
        return any(_holds(c, values, (*path, n)) for n, c in enumerate(condition.any))
    if condition.all is not None:
        return all(_holds(c, values, (*path, n)) for n, c in enumerate(condition.all))
    return values[path]


def _fits(rules: list[Rule], values: dict[Leaf, bool]) -> bool:
    return all(
        _holds(rule.when, values, (n,)) == (rule.kind == "require") for n, rule in enumerate(rules)
    )


def decides(scheme: SchemeRules, facts: Facts) -> set[tuple[Leaf, bool]]:
    """The conditions that alone decide this family's answer, and the answer."""
    who = profile(facts)
    if any(evaluate_condition(rule.when, who) is None for rule in scheme.rules):
        return set()
    values: dict[Leaf, bool] = {}
    for n, rule in enumerate(scheme.rules):
        values |= _values(rule.when, who, (n,))
    fits = _fits(scheme.rules, values)
    return {
        (leaf, fits)
        for leaf, holds in values.items()
        # What people want is theirs to say; no page settles it.
        if not _leaf(scheme, leaf).field.startswith("wants_")
        and _fits(scheme.rules, values | {leaf: not holds}) != fits
    }


def _leaf(scheme: SchemeRules, path: Leaf) -> Condition:
    condition = scheme.rules[path[0]].when
    for n in path[1:]:
        condition = (condition.any or condition.all)[n]
    return condition


@dataclass
class _Found:
    facts: Facts
    settles: set[tuple[Leaf, bool]]


def _stripped(scheme: SchemeRules, facts: Facts, keep: set[tuple[Leaf, bool]]) -> Facts:
    out = dict(facts)
    for name in sorted(set(facts) - set(CORE)):
        less = sensible({k: v for k, v in out.items() if k != name})
        if keep <= decides(scheme, less):
            out = less
    return out


def _on_the_limit(scheme: SchemeRules, facts: Facts, keep: set[tuple[Leaf, bool]]) -> Facts:
    """Move numbers as close to the limit as the same answer allows: 59 and 60
    show a wrong "60", 31 and 72 do not."""
    out = dict(facts)
    for path, _ in sorted(keep):
        leaf = _leaf(scheme, path)
        if type(leaf.value) is not int or leaf.field not in out:
            continue
        step = 1_000 if leaf.field.endswith("_inr") else 1
        for value in (leaf.value, leaf.value + step, leaf.value - step):
            moved = sensible(out | {leaf.field: value})
            if value >= 0 and keep <= decides(scheme, moved):
                out = moved
                break
    return out


def probes(scheme: SchemeRules, state: str, seeds: list[Facts], limit: int = LIMIT) -> list[Facts]:
    """A few families that between them test as many conditions as possible,
    those the rules accept first: a wrong yes hides better than a wrong no."""
    rng = random.Random(scheme.scheme_id)
    pool = []
    for n in range(POOL):
        seed = seeds[n % len(seeds)] if seeds and n % 2 else None
        facts = near(rng, seed, state) if seed else family(rng, state)
        if settles := decides(scheme, facts):
            pool.append(_Found(facts, settles))
    out: list[Facts] = []
    covered: set[tuple[Leaf, bool]] = set()

    def worth(found: _Found) -> tuple[int, int, int]:
        new = found.settles - covered
        return sum(fits for _, fits in new), len(new), -len(found.facts)

    while pool and len(out) < limit:
        best = max(pool, key=worth)
        new = best.settles - covered
        if not new:
            break
        covered |= best.settles
        out.append(_on_the_limit(scheme, _stripped(scheme, best.facts, new), new))
    return out

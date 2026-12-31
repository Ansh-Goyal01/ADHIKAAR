"""The only way from a draft to the live rules: a person, at a terminal."""

import sys
from pathlib import Path

import yaml

from app.pipeline.report import in_words
from app.rules.engine import OfficialCheck, Rule, SchemeRules
from app.rules.loader import SCHEMES_DIR


def as_yaml(scheme: SchemeRules) -> str:
    data = scheme.model_dump(exclude_defaults=True, exclude_none=True)
    for part in [*data["rules"], *data.get("checks", [])]:
        part.setdefault("review_status", "encoded")
    return yaml.safe_dump(data, allow_unicode=True, sort_keys=False, width=100)


def _agrees(part: Rule | OfficialCheck) -> bool:
    print(f"\n{' '.join(part.clause.split())}")
    if isinstance(part, Rule):
        print(f"  {part.kind}: {in_words(part.when)}\n  asks: {part.ask}")
    else:
        print(f"  shown to confirm: {part.text}")
    return input("  Does this say the same as the official sentence? [y/n] ").strip().lower() == "y"


def review(path: Path, live: Path = SCHEMES_DIR) -> bool:
    """Show every rule beside its sentence. All agreed: the scheme goes to the
    live rules as read by a person. One refusal: nothing changes."""
    if not sys.stdin.isatty():
        raise SystemExit("Reviewing needs a person at a terminal.")
    scheme = SchemeRules.model_validate(yaml.safe_load(path.read_text(encoding="utf-8")))
    target = live / f"{scheme.scheme_id}.yaml"
    if target.exists():
        raise SystemExit(f"{scheme.scheme_id} already has live rules.")
    print(f"{scheme.scheme_id}: open {scheme.rules[0].source_url} beside this window.")
    for part in [*scheme.rules, *scheme.checks]:
        if not _agrees(part):
            print(f"\nStopped at `{part.id}`. Nothing was changed.")
            return False
        part.review_status = "verified"
    target.write_text(as_yaml(scheme), encoding="utf-8")
    path.unlink()
    print(f"\nWrote {target.name}. The tests now ask for its names and where to apply.")
    return True

"""The schemes added in December 2026: data/added_schemes.yaml.

AI wrote and checked their rules. Until a person has read a scheme's rules, the
rules engine never calls it more than "likely".
"""

from functools import lru_cache

import yaml

from app.config import settings
from app.ingestion.schemes import SchemeSource

ADDED = settings.corpus_dir.parent / "added_schemes.yaml"


@lru_cache(maxsize=1)
def added_schemes() -> list[SchemeSource]:
    listed = yaml.safe_load(ADDED.read_text(encoding="utf-8"))
    entries = [
        (slug, entry, category)
        for category, schemes in listed["schemes"].items()
        for slug, entry in schemes.items()
    ] + [
        (slug, entry, entry["category"])
        for schemes in listed.get("states", {}).values()
        for slug, entry in schemes.items()
    ]
    return [
        SchemeSource(slug=slug, short_name=entry["short"], name=entry["name"], category=category)
        for slug, entry, category in entries
    ]

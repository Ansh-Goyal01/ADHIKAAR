"""The schemes added in December 2026: data/added_schemes.yaml.

AI wrote and checked their rules, and no person has read them yet. The rules
engine therefore never calls one of them more than "likely".
"""

from functools import lru_cache

import yaml

from app.config import settings
from app.ingestion.schemes import SchemeSource

ADDED = settings.corpus_dir.parent / "added_schemes.yaml"


@lru_cache(maxsize=1)
def added_schemes() -> list[SchemeSource]:
    schemes = yaml.safe_load(ADDED.read_text(encoding="utf-8"))["schemes"]
    return [
        SchemeSource(slug=slug, short_name=entry["short"], name=entry["name"], category=category)
        for category, entries in schemes.items()
        for slug, entry in entries.items()
    ]

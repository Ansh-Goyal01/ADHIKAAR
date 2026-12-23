"""The schemes to add next: data/scheme_shortlist.yaml.

A shortlisted scheme becomes part of the corpus once its official page has been
fetched. The site then lists it, but gives no verdict: that needs a rules file in
app/rules/schemes/, which a person approves.
"""

import json
from functools import lru_cache

import yaml

from app.config import settings
from app.ingestion.schemes import SchemeSource

SHORTLIST = settings.corpus_dir.parent / "scheme_shortlist.yaml"
INDEX = settings.raw_dir / "central-schemes-index.json"


@lru_cache(maxsize=1)
def load_shortlist() -> list[list[SchemeSource]]:
    """One list per batch, in reading order."""
    index = {
        entry["slug"]: entry
        for entry in json.loads(INDEX.read_text(encoding="utf-8"))["schemes"]
    }
    batches = yaml.safe_load(SHORTLIST.read_text(encoding="utf-8"))["batches"]
    return [
        [
            SchemeSource(
                slug=slug,
                short_name=index[slug]["short_title"].strip(),
                name=index[slug]["name"].strip(),
                category=category,
            )
            for category, slugs in batch["schemes"].items()
            for slug in slugs
        ]
        for batch in batches
    ]


def shortlisted() -> list[SchemeSource]:
    return [source for batch in load_shortlist() for source in batch]

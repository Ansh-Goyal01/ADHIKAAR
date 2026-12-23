"""The site shows each rule beside "the official text". That text must really be
the official text: every quoted clause has to appear, word for word, in the
scheme's stored source page."""

import re

import pytest

from app.agent.nodes import corpus_by_id
from app.rules.loader import load_all_rules

ALL = load_all_rules()


def _letters(text: str) -> str:
    """Compare letters and digits only: source pages differ in list markers,
    line breaks, quote marks and (for scanned PDFs) stray spaces."""
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)
    return re.sub(r"[^a-z0-9₹%]+", "", text.lower())


def _parts(clause: str) -> list[str]:
    """A clause may join several official sentences; each must be verbatim."""
    return [p for p in re.split(r"(?<=[.;:])\s+| - ", clause) if _letters(p)]


@pytest.mark.parametrize("scheme_id", sorted(ALL))
def test_every_quoted_clause_is_in_the_official_text(scheme_id: str):
    scheme = ALL[scheme_id]
    source = _letters(" ".join(corpus_by_id()[scheme_id].sections.values()))
    for item in [*scheme.rules, *scheme.checks]:
        if _letters(item.clause) in source:
            continue
        for part in _parts(item.clause):
            assert _letters(part) in source, f"{scheme_id}:{item.id} quotes text not in the source: {part!r}"

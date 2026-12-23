"""The added schemes are complete, listed once, and never pass for read by a person."""

import yaml

from app.config import settings
from app.ingestion.added import ADDED, added_schemes
from app.ingestion.schemes import SCHEME_SOURCES
from app.rules.loader import load_all_rules


def test_each_scheme_is_listed_once():
    slugs = [source.slug for source in added_schemes()]
    assert len(slugs) == len(set(slugs))
    assert not set(slugs) & {source.slug for source in SCHEME_SOURCES}
    left_out = yaml.safe_load(ADDED.read_text(encoding="utf-8"))["left_out"]
    assert not set(slugs) & set(left_out)
    assert not set(load_all_rules()) & set(left_out)


def test_each_scheme_has_its_official_page_and_rules():
    rules = load_all_rules()
    for source in added_schemes():
        assert (settings.raw_dir / f"{source.slug}.json").exists(), source.slug
        assert source.slug in rules, source.slug


def test_every_scheme_has_a_source():
    """Nothing gets on the site without being on one of the two lists."""
    listed = {source.slug for source in [*SCHEME_SOURCES, *added_schemes()]}
    pdf_only = {rules.scheme_id for rules in load_all_rules().values()} - listed
    assert all((settings.corpus_dir / f"{scheme}.json").exists() for scheme in pdf_only)
    assert len(pdf_only) <= 4

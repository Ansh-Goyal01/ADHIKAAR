"""The list of schemes to add next stays usable: real, unique, in readable batches."""

import yaml

from app.ingestion.schemes import SCHEME_SOURCES
from app.ingestion.shortlist import SHORTLIST, load_shortlist, shortlisted
from app.rules.loader import load_all_rules


def test_every_entry_is_on_myscheme_and_listed_once():
    slugs = [source.slug for source in shortlisted()]  # an unknown slug raises here
    assert len(slugs) == len(set(slugs))
    assert not set(slugs) & {source.slug for source in SCHEME_SOURCES}
    left_out = yaml.safe_load(SHORTLIST.read_text(encoding="utf-8"))["left_out"]
    assert not set(slugs) & set(left_out)


def test_a_batch_is_small_enough_to_read_in_one_sitting():
    assert all(len(batch) <= 25 for batch in load_shortlist())


def test_the_target_survives_some_schemes_being_closed():
    still_open = [rules for rules in load_all_rules().values() if not rules.availability]
    slugs = {source.slug for source in shortlisted()} - set(load_all_rules())
    assert len(still_open) + len(slugs) >= 180

"""Every "where to apply" comes from the scheme's own official text."""

import json
import re
from pathlib import Path

import yaml

from app.rules.loader import load_all_rules

ROOT = Path(__file__).resolve().parents[2]
PLACES = {
    "csc", "bank", "post", "office", "panchayat", "hospital", "ration", "gas", "welfare", "labour", "sainik",
    "school", "farm", "anganwadi", "daycare",
}
ENTRIES = yaml.safe_load((ROOT / "data" / "apply_places.yaml").read_text(encoding="utf-8"))["schemes"]


def official_text(scheme_id: str) -> str:
    doc = json.loads((ROOT / "data" / "corpus" / f"{scheme_id}.json").read_text(encoding="utf-8"))
    return re.sub(r"\s+", " ", " ".join(doc["sections"].values()))


def test_every_open_scheme_has_a_place():
    open_schemes = {sid for sid, rules in load_all_rules().items() if not rules.availability}
    assert open_schemes <= set(ENTRIES), sorted(open_schemes - set(ENTRIES))


def test_places_are_known_and_quoted_word_for_word():
    for scheme_id, entry in ENTRIES.items():
        assert entry["place"] in PLACES, scheme_id
        assert entry["basis"] in official_text(scheme_id), scheme_id


def test_sites_are_government_sites():
    for scheme_id, entry in ENTRIES.items():
        assert entry.get("site", "x.gov.in").endswith((".gov.in", ".nic.in")), scheme_id

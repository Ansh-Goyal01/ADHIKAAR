"""The generated files the website runs on must match the rules in this repo."""

import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _script(name: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_parity_cases_are_up_to_date() -> None:
    script = _script("generate_parity_fixtures")
    stored = json.loads(script.OUT.read_text(encoding="utf-8"))
    assert stored == json.loads(json.dumps(script.build())), (
        "rules changed — run scripts/generate_parity_fixtures.py"
    )


def test_website_rules_are_up_to_date() -> None:
    script = _script("generate_scheme_data")
    stored = json.loads(script.ENGINE_OUT.read_text(encoding="utf-8"))
    live = script.load_all_rules()
    assert [s["scheme_id"] for s in stored] == list(live)
    for scheme in stored:
        doc = {k: scheme[k] for k in ("short_name", "name", "category", "page_url")}
        assert scheme == script.engine_scheme(live[scheme["scheme_id"]], doc), (
            "rules changed — run scripts/generate_scheme_data.py"
        )

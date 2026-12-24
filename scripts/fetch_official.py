"""One-off, run by .github/workflows/official-text.yml. Step 1: the list of
schemes of every state and union territory. Step 2: the pages in state-picks.txt."""

import json
import time
from pathlib import Path

import httpx

from app.config import settings
from app.ingestion.fetch import SEARCH_URL, _get, fetch_scheme_bundle
from app.ingestion.schemes import SchemeSource

ROOT = Path(__file__).resolve().parent.parent
REPORT = ROOT / "fetch-report.json"
PICKS = ROOT / "state-picks.txt"
STATES = [
    "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
    "Chandigarh", "Chhattisgarh", "Dadra & Nagar Haveli and Daman & Diu", "Delhi", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
    "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
    "Telangana", "Tripura", "Uttarakhand", "West Bengal",
]
report: dict = {"states": {}, "ok": [], "failed": {}}


def state_index(client: httpx.Client, state: str) -> list[dict]:
    facets = [{"identifier": "beneficiaryState", "value": state}]
    rows, start = {}, 0
    while True:
        params = {"lang": "en", "q": json.dumps(facets), "keyword": "", "sort": "",
                  "from": str(start), "size": "50"}
        hits = _get(client, SEARCH_URL, params).get("data", {}).get("hits", {})
        items = hits.get("items", [])
        for item in items:
            f = item.get("fields", {})
            if f.get("slug") and f.get("level") != "Central":
                rows[f["slug"]] = f
        start += 50
        if not items or start >= hits.get("page", {}).get("total", 0):
            return list(rows.values())
        time.sleep(0.6)


with httpx.Client() as client:
    try:
        if PICKS.exists():
            for line in PICKS.read_text(encoding="utf-8").splitlines():
                if not line.strip():
                    continue
                slug, category, short, name = line.split("|", 3)
                out = settings.raw_dir / f"{slug}.json"
                if out.exists():
                    continue
                try:
                    bundle = fetch_scheme_bundle(
                        client, SchemeSource(slug=slug, name=name, short_name=short, category=category))
                    out.write_text(json.dumps(bundle, ensure_ascii=False, indent=1), encoding="utf-8")
                    report["ok"].append(slug)
                except Exception as exc:  # noqa: BLE001 - keep going, report at the end
                    report["failed"][slug] = f"{type(exc).__name__}: {exc}"[:200]
                time.sleep(0.6)
        else:
            index = {}
            for state in STATES:
                try:
                    index[state] = state_index(client, state)
                    report["states"][state] = len(index[state])
                except Exception as exc:  # noqa: BLE001
                    report["failed"][state] = f"{type(exc).__name__}: {exc}"[:200]
                print(state, report["states"].get(state), flush=True)
            (settings.raw_dir / "state-index-2026-12.json").write_text(
                json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    finally:
        REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")

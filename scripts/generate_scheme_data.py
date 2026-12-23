"""Generate the frontend's data from the committed corpus + rules repository.

Writes to frontend/lib/data/:
  engine.json    the executable rules — the website decides eligibility from
                 this, in the visitor's browser
  packets.json   documents and application steps, parsed once here; loaded
                 after the verdicts are on screen
  schemes.json   the browsable catalogue: names, benefits, labels
  counts.json    the few totals every page needs
  scheme-texts.json  full official text, clauses and references, for the scheme
                 pages only
  freshness.json when the catalogue was last compared with the live pages

Re-run after any corpus or rules change:
  cd backend && uv run python ../scripts/generate_scheme_data.py
"""

import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "backend"))

from app.rules.application import parse_application_modes, parse_document_items  # noqa: E402
from app.rules.doc_guides import guide_keys_for  # noqa: E402
from app.rules.engine import Condition, SchemeRules  # noqa: E402
from app.rules.loader import load_all_rules  # noqa: E402

CORPUS_DIR = ROOT / "data" / "corpus"
RULES_DIR = ROOT / "backend" / "app" / "rules" / "schemes"
FRESHNESS_DIR = ROOT / "data" / "freshness"
PLAIN_NAMES = ROOT / "data" / "scheme_names.json"
BENEFIT_VALUES = ROOT / "data" / "benefit_values.yaml"
APPLY_PLACES = ROOT / "data" / "apply_places.yaml"
OUT = ROOT / "frontend" / "lib" / "data" / "schemes.json"
FRESHNESS_OUT = ROOT / "frontend" / "lib" / "data" / "freshness.json"
COUNTS_OUT = ROOT / "frontend" / "lib" / "data" / "counts.json"
ENGINE_OUT = ROOT / "frontend" / "lib" / "data" / "engine.json"
TEXTS_OUT = ROOT / "frontend" / "lib" / "data" / "scheme-texts.json"
PACKETS_OUT = ROOT / "frontend" / "lib" / "data" / "packets.json"

# Schemes deliberately outside Adhikaar's scope — the applicant is not an
# individual, so the eligibility check can never apply. Distinct from
# "coming soon" (a rules-pending state): this is a final, honest exclusion.
OUT_OF_SCOPE = {
    "hepsn": (
        "This grant is applied for by a college or institution, not by an "
        "individual — so a personal eligibility check doesn't apply."
    ),
}


def strip_markdown(text: str) -> str:
    """Corpus sections are markdown-ish; catalog snippets must be plain prose."""
    out = re.sub(r"^\s{0,3}#{1,6}\s*", "", text, flags=re.MULTILINE)  # headings
    out = re.sub(r"^\s{0,3}>\s?", "", out, flags=re.MULTILINE)  # blockquotes
    # list markers — bullets tolerate a missing space after the marker ("-Cashless…")
    out = re.sub(r"^\s*(?:[-*+]\s*|\d+\.\s+)", "", out, flags=re.MULTILINE)
    out = re.sub(r"\*\*([^*]+)\*\*", r"\1", out)  # bold
    out = re.sub(r"\*([^*]+)\*", r"\1", out)  # italics
    out = re.sub(r"`([^`]+)`", r"\1", out)  # code
    out = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", out)  # links
    return out


def first_sentences(text: str, max_chars: int = 220) -> str:
    """A short, clean snippet for catalog cards."""
    flat = re.sub(r"\s+", " ", strip_markdown(text or "")).strip()
    # bullets glued to the previous sentence survive line-based stripping
    # ("…per year.- Comprehensive…") — a sentence break is what was meant
    flat = re.sub(r"\.\s*-\s+", ". ", flat)
    if len(flat) <= max_chars:
        return flat
    cut = flat[:max_chars]
    last_stop = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "))
    return cut[: last_stop + 1] if last_stop > 80 else cut.rsplit(" ", 1)[0] + "…"


def load_rules(scheme_id: str) -> list[dict]:
    path = RULES_DIR / f"{scheme_id}.yaml"
    if not path.exists():
        return []
    doc = yaml.safe_load(path.read_text(encoding="utf-8"))
    return [
        {
            "id": rule["id"],
            "kind": rule["kind"],
            "clause": re.sub(r"\s+", " ", rule["clause"]).strip(),
            "source_url": rule["source_url"],
        }
        for rule in doc.get("rules", [])
    ]


def is_closed(scheme_id: str) -> bool:
    path = RULES_DIR / f"{scheme_id}.yaml"
    if not path.exists():
        return False
    return bool(yaml.safe_load(path.read_text(encoding="utf-8")).get("availability"))


def scheme_state(scheme_id: str) -> str | None:
    """The one state a state scheme serves, read from its own residence rule
    (a require rule `state eq <name>`) so the catalog badge and the engine
    can never disagree. None for central schemes."""
    path = RULES_DIR / f"{scheme_id}.yaml"
    if not path.exists():
        return None
    doc = yaml.safe_load(path.read_text(encoding="utf-8"))
    for rule in doc.get("rules", []):
        when = rule.get("when", {})
        if rule["kind"] == "require" and when.get("field") == "state" and when.get("op") == "eq":
            return when["value"]
    return None


def load_benefit_values() -> dict[str, dict]:
    """R6 — verified benefit-value entries only. Pending entries never reach
    the frontend: same nothing-unverified-is-live invariant as rules."""
    if not BENEFIT_VALUES.exists():
        return {}
    doc = yaml.safe_load(BENEFIT_VALUES.read_text(encoding="utf-8")) or {}
    verified = {}
    for scheme_id, entry in (doc.get("schemes") or {}).items():
        if entry.get("review_status") == "verified":
            verified[scheme_id] = {
                "label": entry["label"],
                "amount_inr": entry["amount_inr"],
                "period": entry["period"],
            }
    return verified


def latest_freshness_summary() -> dict | None:
    """Condense the newest R7 monitor report (data/freshness/report-*.json) for
    the frontend: when the catalog was last diffed against live myScheme text,
    and which schemes drifted. Reports are date-named, so lexical max = newest."""
    reports = sorted(FRESHNESS_DIR.glob("report-*.json"))
    if not reports:
        return None
    report = json.loads(reports[-1].read_text(encoding="utf-8"))
    return {
        "generated_at": report["generated_at"],
        "schemes_checked": report["schemes_checked"],
        "fetch_failures": report["fetch_failures"],
        "changed": {
            diff["scheme_id"]: {
                "needs_review": diff["needs_review"],
                "sections": [
                    f'{change["section"]} ({change["change"]})' for change in diff["changes"]
                ],
            }
            for diff in report["changed"]
        },
    }


def condition_json(condition: Condition) -> dict:
    """Only the form that is set, so the browser never sees null branches."""
    if condition.any is not None:
        return {"any": [condition_json(c) for c in condition.any]}
    if condition.all is not None:
        return {"all": [condition_json(c) for c in condition.all]}
    return {"field": condition.field, "op": condition.op, "value": condition.value}


def one_line(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def engine_scheme(rules: SchemeRules, doc: dict) -> dict:
    """One scheme's rules as the browser engine reads them. Optional keys are
    written only when they differ from the engine's defaults."""
    out: dict = {
        "scheme_id": rules.scheme_id,
        "short_name": doc["short_name"],
        "name": doc["name"],
        "category": doc["category"],
        "page_url": doc["page_url"],
        "rules": [],
    }
    for rule in rules.rules:
        row: dict = {
            "id": rule.id,
            "kind": rule.kind,
            "when": condition_json(rule.when),
            "clause": one_line(rule.clause),
            "source_url": rule.source_url,
            "ask": one_line(rule.ask),
        }
        if rule.self_declared:
            row["self_declared"] = True
            row["verify_hint"] = one_line(rule.verify_hint)
        if rule.if_unknown == "confirm":
            row["if_unknown"] = "confirm"
            row["confirm_text"] = one_line(rule.confirm_text)
        out["rules"].append(row)
    if not rules.read_by_a_person:
        out["unread"] = True
    if rules.checks:
        out["checks"] = [
            {
                "id": check.id,
                "text": one_line(check.text),
                "clause": one_line(check.clause),
                "source_url": check.source_url,
                **({"skip_when": condition_json(check.skip_when)} if check.skip_when else {}),
            }
            for check in rules.checks
        ]
    if rules.availability:
        out["availability"] = rules.availability.model_dump(
            exclude={"review_status"}, exclude_none=True
        )
    return out


def packet(doc: dict) -> dict:
    sections = doc.get("sections", {})
    documents = sections.get("documents", "")
    application = sections.get("application", "")
    return {
        "document_guide_keys": guide_keys_for(documents),
        "application_modes": [m.model_dump() for m in parse_application_modes(application)],
        "document_items": [
            i.model_dump(exclude_none=True) for i in parse_document_items(documents)
        ],
    }


def write_engine_data() -> None:
    docs = {
        doc["scheme_id"]: doc
        for doc in (
            json.loads(p.read_text(encoding="utf-8")) for p in sorted(CORPUS_DIR.glob("*.json"))
        )
    }
    live = load_all_rules()
    engine = [engine_scheme(rules, docs[sid]) for sid, rules in live.items()]
    packets = {sid: packet(docs[sid]) for sid in live}
    for path, data in ((ENGINE_OUT, engine), (PACKETS_OUT, packets)):
        path.write_text(
            json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8"
        )
    print(f"{len(engine)} schemes -> {ENGINE_OUT.name}, {PACKETS_OUT.name}")


def main() -> None:
    write_engine_data()
    benefit_values = load_benefit_values()
    places = yaml.safe_load(APPLY_PLACES.read_text(encoding="utf-8"))["schemes"]
    plain_names = json.loads(PLAIN_NAMES.read_text(encoding="utf-8"))
    unread = {sid for sid, rules in load_all_rules().items() if not rules.read_by_a_person}
    schemes = []
    texts = {}
    for path in sorted(CORPUS_DIR.glob("*.json")):
        doc = json.loads(path.read_text(encoding="utf-8"))
        sections = doc.get("sections", {})
        rules = load_rules(doc["scheme_id"])
        texts[doc["scheme_id"]] = {
            "sections": {
                key: sections[key]
                for key in (
                    "details",
                    "benefits",
                    "eligibility",
                    "exclusions",
                    "application",
                    "documents",
                )
                if sections.get(key)
            },
            "rules": rules,
            "references": doc.get("references", []),
        }
        schemes.append(
            {
                "scheme_id": doc["scheme_id"],
                "short_name": doc["short_name"],
                # Everyday words for people who don't know the acronym.
                "plain_name": plain_names.get(doc["scheme_id"]),
                "name": doc["name"],
                "category": doc["category"],
                # myScheme labels state schemes "State" or "State/ UT".
                "level": "state" if doc.get("level", "").startswith("State") else "central",
                "state": scheme_state(doc["scheme_id"]),
                "ministry": doc["ministry"],
                "page_url": doc["page_url"],
                "fetched_at": doc.get("fetched_at"),
                "benefit_snippet": first_sentences(sections.get("benefits", "")),
                "rule_count": len(rules),
                "unread": doc["scheme_id"] in unread,
                "closed": is_closed(doc["scheme_id"]),
                "benefit_value": benefit_values.get(doc["scheme_id"]),
                # Where to apply; the quoted basis stays in apply_places.yaml.
                "place": places.get(doc["scheme_id"], {}).get("place"),
                "site": places.get(doc["scheme_id"], {}).get("site"),
                "out_of_scope": doc["scheme_id"] in OUT_OF_SCOPE,
                "out_of_scope_reason": OUT_OF_SCOPE.get(doc["scheme_id"], ""),
            }
        )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        json.dumps(schemes, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    TEXTS_OUT.write_text(
        json.dumps(texts, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    live = [s for s in schemes if s["rule_count"] and not s["out_of_scope"]]
    still_open = [s for s in live if not s["closed"]]
    counts = {
        "schemes": len(still_open),
        "closed": len(live) - len(still_open),
        "catalog": len(schemes),
        "out_of_scope": sum(1 for s in schemes if s["out_of_scope"]),
        "rules": sum(s["rule_count"] for s in still_open),
        "unread": sum(1 for s in still_open if s["unread"]),
    }
    COUNTS_OUT.write_text(json.dumps(counts, indent=1) + "\n", encoding="utf-8")
    print(f"{len(schemes)} schemes -> {OUT.name}, {TEXTS_OUT.name}, {COUNTS_OUT.name}")

    freshness = latest_freshness_summary()
    FRESHNESS_OUT.write_text(
        json.dumps(freshness, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    label = freshness["generated_at"][:10] if freshness else "no report yet"
    print(f"freshness ({label}) -> {FRESHNESS_OUT}")


if __name__ == "__main__":
    main()

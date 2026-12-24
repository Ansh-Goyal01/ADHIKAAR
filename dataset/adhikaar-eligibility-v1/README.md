# Adhikaar Eligibility Dataset — v1

An **auditable, clause-cited dataset of Indian welfare-scheme eligibility rules**,
plus a hand-labeled persona set for evaluating eligibility systems. Every rule
carries the verbatim official text it encodes and a link to its government source.
`review_status` says whether a person has read the rule (all 1,154 today) or only AI has checked it.

**License:** [CC BY 4.0](LICENSE) · **Datasheet:** [DATASHEET.md](DATASHEET.md) ·
**Integrity:** [manifest.json](manifest.json) (counts + SHA-256 per file)

## What's inside

| File | Description |
|------|-------------|
| `rules.jsonl` | One row per eligibility rule: condition tree + **verbatim `clause`** + `source_url`. |
| `schemes.jsonl` | One row per scheme: names, version, rule counts, declared `simplifications`. |
| `personas.jsonl` | 67 labeled household personas (`train`/`heldout`) with gold verdicts. |
| `schema.json` | Field-by-field documentation for the three data files. |
| `eval_report.json` | Reproducible headline metrics: deterministic rules engine vs LLM baseline. |
| `manifest.json` | Version, source commit, per-file hashes and counts. |

## Quickstart

```python
import json

rules   = [json.loads(l) for l in open("rules.jsonl",    encoding="utf-8")]
schemes = [json.loads(l) for l in open("schemes.jsonl",  encoding="utf-8")]
people  = [json.loads(l) for l in open("personas.jsonl", encoding="utf-8")]

# Every rule is grounded in official text you can verify:
r = rules[0]
print(r["clause"], "->", r["source_url"])

# Personas carry hand-written gold labels; 'need_info' means "correctly abstain":
p = people[0]
print(p["message"], p["gold"])
```

## The headline

Two measurements, and they are not the same thing:

- **Rules alone, facts typed in by hand** (`rules_engine_on_typed_facts`, December 2026):
  67 people, 126 checks, 0 wrong "yes", 0 wrong "no", 4 left undecided. No LLM anywhere.
  Reproduce with `python -m evals.run_rules_only` from `backend/`.
- **An LLM reads free text, then the rules decide** (`labeled_pairs`, July 2026, before the
  December rule review): 91.3% on 92 pairs with 0 wrong "yes", against 54.35% and 14 wrong
  "yes" for an LLM deciding by itself. On the 15 held-out pairs it was 86.7% with 1 wrong "yes".

The people and their answers were written by the project's own author, so treat these as
regression tests, not as proof of accuracy in the field. Method: [`DATASHEET.md`](DATASHEET.md).

## Rebuild / verify

```bash
python scripts/build_dataset.py          # regenerate this bundle from the repo
```

`manifest.json` records a SHA-256 for every file, so a rebuild that changes any
content is immediately visible in the diff.

## Citation

> Adhikaar Eligibility Dataset v1 (CC BY 4.0), Adhikaar contributors, 2026.

⚠️ Not a substitute for official determination. Rules are simplified (see each
scheme's `simplifications`) and government text can change — always verify against
the cited `source_url`.

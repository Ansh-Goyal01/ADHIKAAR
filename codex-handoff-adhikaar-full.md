# Handoff to Codex: Adhikaar feature work

Another agent (Claude Code) explored this repo, wrote the plan in **Part A**, and I approved it
with the answers in **Part B**. That agent has stopped. Some of the plan may already be done,
partly done, or not started.

**Your job right now is in Part C.** Inspect the folder, work out what has been done, and tell me
what you will do next. **Don't change any code until I reply.**

The task brief is `claude-code-prompt-adhikaar-bnb26.md` in the repo root. Its invariants and
rules still apply in full.

---

# PART A: The approved plan (the previous agent's plan)

## Adhikaar × PS-02: application packet, UP schemes, assisted mode, case file

### Context

The brief (`claude-code-prompt-adhikaar-bnb26.md`) asks for the gaps between Adhikaar and Problem
Statement 02 to be closed without weakening the deterministic, cited, no-PII architecture.

The product today finds and explains eligibility. It does not prepare an application, covers
central schemes only, has no operator (human-in-the-loop) mode, and keeps no durable case state.
The goal is one coherent product, and every verdict must still come from the rules engine.

## 1. Current data flow (verified by reading the code)

```
Wizard (app/check, lib/wizard.ts) ──answersToProfile──► POST /api/assess {message:"", profile, lang}
  api/main.py: to_english(message) → run_assessment() → translate_response(lang)
  LangGraph (agent/graph.py, engine="rules"):
    build_profile   – wizard path skips the LLM entirely; free text → Gemini→Groq extraction
                      (PROFILE_PROMPT), merge with prior, deterministic "enough to assess" gate
    retrieve        – Chroma + reranker; decides which schemes may show need_more_info
    rules_assess_and_compose (rules_nodes.py)
        evaluate_scheme() per rules/schemes/*.yaml (three-valued; self_declared → likely_eligible)
        need_more_info kept only for retrieved schemes
        LLM writes 1-line summaries only; any exception → TEMPLATE_SUMMARIES (silent)
        SchemeResult ← corpus doc: documents (raw md), document_guide_keys (doc_guides.py),
                       how_to_apply (raw "### Application mode: X" md), confirm_before_applying
                       (verify_hints of met self-declared rules), near_miss (engine.find_near_miss)
  translate_response: prose only (summary, reasons, asks, documents md, how_to_apply md…);
                      verdicts/names/URLs/clauses invariant; failures → English (silent)
Results page (app/results/page.tsx, client): ResultCard, PrintSchemeList, ValueHeadline,
  DocumentChecklist (ephemeral ticks), DocGuides (by guide key), WhatIf (re-calls /api/assess,
  diffVerdicts), Feedback. Persistence = localStorage wizard answers + family list; share = ?p= code.
Static catalog: scripts/generate_scheme_data.py → frontend/lib/data/schemes.json (+ freshness.json).
Ingestion: SCHEME_SOURCES → fetch (raw/) → build (corpus/, level from myScheme) → index (chroma/).
Freshness monitor iterates SCHEME_SOURCES, so UP schemes are included automatically.
```

**Key facts that shape the plan**

- 17 of 50 corpus docs have no documents section, so the honest "not listed" message will show often.
- Application markdown uses `### Application mode: Online|Offline` blocks with `- ` lists or `**Step N:**` lines. It must be parsed **before** translation, because translated headings can't be parsed.
- **There is no frontend test runner.** Node v24 strips types natively, so `node --test` on pure `.ts` modules works without a new dependency, provided those modules use `import type` only and no `@/` aliases.
- **No rule uses `state` yet, and `state` has no validator.** The extractor could send "UP".
- **Next 16 notes that matter here:**
  - `params` / `searchParams` are Promise-only in server pages.
  - Client components using `useSearchParams` need a `<Suspense>` boundary; the results page already has one.
  - The repo reads `localStorage` behind the `useIsClient()` pattern.
  - No new routes are needed: all new UI is client components on `/results` and `/check`.

## 2. Environment blockers and conflicts with older notes

- **BLOCKER:** Windows Application Control blocks the `_pydantic_core` DLL in both `backend/.venv` and global Python 3.11 (`ImportError: DLL load failed … Application Control policy`).
  - This blocks pytest, ingestion / index, evals, `generate_locales.py` and the API server.
  - Only pure-yaml/json scripts, such as `generate_scheme_data.py`, can run.
- **Uncommitted WIP from an earlier session:** `dataset/`, `scripts/build_dataset.py`, `backend/tests/test_dataset_bundle.py`, `app/trust/`, plus diffs in `nav.tsx`, `.gitignore` and 11 locale files. New commits would sweep this in.
- **TASKS.md R9** says the "state pilot [comes] LAST, via extraction → human-review pipeline". The brief wins: rules are hand-encoded, which is stricter than LLM extraction.
- **Rule location.** The repo convention is that only human-certified rules live in `rules/schemes/`, with drafts in `rules/proposed/`. The brief says new rules are `encoded`; see Q3.
- **DocumentChecklist promise.** Its ticks are described as "ephemeral by design", so P1-B persistence must be opt-in to keep that promise true.
- **Stale note.** `command.txt` says `cd web`, but the folder is `frontend/`.
- **Commit messages** carry no attribution trailer.

## 3. Plan per item

### P0-A: Application Packet

**Design choice:** extend `SchemeResult` rather than adding `POST /api/packet`.

- Every packet input (corpus sections, rule findings, profile) already exists inside `rules_assess_and_compose`.
- A second endpoint would re-run the engine and re-translate, double the rate-limited calls, and stop packets from rendering from a saved case offline.
- Structured fields, parsed from the English source, flow through the existing edge translation.

**Backend**

- New `backend/app/rules/application.py` (deterministic, no LLM):
  - `parse_application_modes(md) -> list[ApplicationMode]`:
    - splits on `### Application mode:`;
    - splits steps on list items and `**Step N:**` lines;
    - turns any unparseable block into one verbatim step;
    - extracts links.

    **Invariant:** each step is a whitespace-normalised substring of the source, which is the "maps to source text" check done deterministically.
  - `document_items(md) -> list[DocumentItem{text, group, guide_key}]`:
    - leaf list items become items;
    - bold and quote lines become groups;
    - the per-item `guide_key` reuses `doc_guides._PATTERNS`.
- `agent/state.py`:
  - add `ApplicationMode{mode: online|offline|other, steps, links}`, `DocumentItem` and `ConfirmationStep{rule_id, text}`;
  - `SchemeResult` gains `application_modes`, `document_items` and `confirmations`; the existing `confirm_before_applying` stays;
  - populate them in `rules_nodes.py` and `nodes.verify_and_compose` (both engines, like `document_guide_keys`).
- `i18n/translate.py`: add translation slots for step text, item text, group text and confirmation text. Mode enums and links stay invariant.
- The LLM plain-language rewrite of steps is not built; source steps render as-is (Q12).
- Tests go in `tests/test_application_packet.py`:
  - real corpus fixtures: `pm-svanidhi` (Step N), `ignwps` (lists), `nswf` (no application section);
  - every step is a substring of its source, and links are preserved;
  - no documents section gives `[]`;
  - translation keeps slot alignment (monkeypatched translator), with verdicts and links untouched.

**Frontend**

- `lib/types.ts`: mirror the new fields.
- `lib/packet.ts` (pure, node-testable):
  - `buildWorksheet(profile)` returns generic rows: name (always "fill yourself"), age, gender, category, income, state, area, BPL, bank account. Each row is marked filled or toFill, and the worksheet is labelled "Generic worksheet, not the official form".
  - `rankMissingDocuments(entitled, have)` ranks guide keys by the number of entitled schemes needing them, excluding ticked documents. Ties break by `KNOWN_KEYS` order.
  - `packetShareText(...)` builds the WhatsApp summary.
- `components/assess/application-packet.tsx` renders, per scheme:
  - the worksheet;
  - the have/missing tracker, where missing items show the localized DocGuide where/cost/time, and items without a guide say "ask at the office";
  - the honest "The official page doesn't list documents — confirm at the office" message;
  - numbered steps per mode, with the official link;
  - "Before you go" (confirmations);
  - Print and WhatsApp buttons.
- `components/assess/document-priority.tsx` shows "Get these first: income certificate — needed for 3 of your schemes".
- `result-card.tsx`: "Prepare application" on eligible and likely_eligible cards opens that scheme's packet.
- The existing `DocumentChecklist` becomes the tracker, so the page has one tick state (Q11).
- Print: "Print packet" sets `html[data-print="packet"]`, and `globals.css` `@media print` shows only the packet. It resets on `afterprint`.
- `en.ts` gets new `packet.*` keys.
- `package.json` gets `"test": "node --test tests/"`, with tests in `frontend/tests/packet.test.ts`.

**Commits**

- `feat(packet): structured application steps and document items`
- `feat(packet): application packet UI`
- `feat(packet): cross-scheme document priority`

### P0-B: Uttar Pradesh state schemes

These were checked on myScheme; all are `level: State` with beneficiaryState UP.

| slug | scheme | encodable criteria (official text) |
|---|---|---|
| `upoaps` | UP Old Age Pension | age 60–150; BPL or income ≤₹46,080 rural / ≤₹56,460 urban. No residency clause (Q5) |
| `wpup` | Widow Pension – UP | permanent UP resident; husband died; age ≥18; family income ≤₹2,00,000; excludes other state/central pension |
| `dpyup` | Divyang Pension – UP | ≥18; permanent resident; ≥40% disability; income within poverty line (46,080 / 56,460); excludes other pension / free govt maintenance |
| `ksy` | Kanya Sumangala Yojana | UP resident with residence proof; income ≤₹3,00,000; ≤2 children (twins exception, Q7) |
| `mpss` | Post-matric Scholarship – UP (OBC, Backward Welfare Dept) | native of and studying in UP; parents' income ≤₹2 lakh; OBC |
| `pmcup` | SC/ST Pre-matric – UP | resident; SC/ST; income ≤₹2.5L (component 1); age 12–20 on 1 July (Q6) |

Not on myScheme: UP Samuhik Vivah (the closest is `mgs`, the OBC Marriage Grant; see Q8) and any UP-specific SC post-matric scheme (see Q9).

**Steps**

1. **Ingest.** Add the six entries to `ingestion/schemes.py` `SCHEME_SOURCES`, then run `python -m app.ingestion fetch` (existing raw files are skipped) → `build` → `index`. Check that `git diff data/corpus` shows only new files.
2. **State normalisation.** Add `backend/app/agent/states.py` with canonical `INDIAN_STATES` plus aliases (UP, U.P., case).
   - Add a `field_validator("state")` on `UserProfile`; unknown values become `None`.
   - A parity test parses `frontend/lib/wizard.ts` so the two lists can't drift.
3. **New optional profile fields:**
   - `receives_other_govt_pension: bool` (wpup and dpyup exclusions);
   - `number_of_children: int` (ksy).

   Wire both into:
   - `PROFILE_PROMPT`
   - `lib/types.ts`
   - the wizard (shown when state === "Uttar Pradesh")
   - `answersToProfile`
   - profile-chips
   - the wizard overlay
   - tests
4. **Rules** in `rules/schemes/<slug>.yaml` (location per Q3):
   - `review_status: encoded`, a verbatim clause, the myScheme `source_url`, `notes_for_reviewer` on every judgement call, and `simplifications` for anything not encoded;
   - the UP residency rule is `field: state eq "Uttar Pradesh"`, `self_declared: true`, with a `verify_hint` about domicile / residence proof (ksy's own accepted proofs come from its text), per Q4;
   - OR-thresholds use `any:[all:[area=rural, income≤46080], all:[area=urban, income≤56460]]` (plus `has_bpl_card` for upoaps).
5. **Presentation filter** in `rules_nodes.py`; the engine is untouched.
   - If the person's state is known and a scheme's state rule failed, the scheme is left out of results instead of listed as "not eligible". This also keeps a "move to UP" near-miss from ever surfacing.
   - If the state is unknown, the rule stays unknown → need_more_info (retrieval-gated).
6. **UI and data:**
   - `generate_scheme_data.py` emits `level` and `state`, with state read from the scheme's state rule (a single source of truth);
   - `lib/schemes.ts` types and `audiences` map entries;
   - `components/schemes/scheme-level-badge.tsx` ("State scheme — Uttar Pradesh") on result cards, the catalog and scheme pages;
   - a Central/State filter in `catalog.tsx`;
   - the wizard's state help text ("central schemes only") updated;
   - `schemes.json` regenerated.
7. **`benefit_values.yaml`:** `pending` entries only where myScheme states an amount (wpup and dpyup ₹1,000/month; pmcup ₹3,500/yr for day scholars; ksy and mpss vary). upoaps states no amount, so it gets no entry.
8. **Tests:**
   - add "Uttar Pradesh"→"Bihar" to `ALT_LITERAL` in `test_rules.py`, so the three-state test covers every new rule automatically;
   - hand-written boundaries:

     | Scheme | Boundaries |
     |---|---|
     | upoaps | age 59/60; each income edge in each area; the BPL-or-income path |
     | wpup | age 17/18; income 200000/200001; the pension exclusion |
     | dpyup | disability 39/40% |
     | ksy | income 300000/300001; children 2/3 |
     | mpss | income 200000/200001; OBC |
     | pmcup | age 11/12/20/21 |
   - state normalisation and parity;
   - the out-of-state filter;
   - UP residency → likely_eligible;
   - extraction of the new fields (mocked LLM).

**Commits**

- `feat(up): state normalisation and new profile fields`
- `feat(up): ingest and encode 6 UP state schemes`
- `feat(up): state badge and central/state catalog filter`

### P1-A: Assisted mode (CSC / Jan Seva Kendra)

- An "Assisted mode" toggle in the results header.
- For each likely_eligible result × `confirmations[]` (rule_id + hint), the operator gets a "Document seen" checkbox and an optional short note. Checking it produces an annotation shown as a separate "Verified by operator: …" badge.
- **The verdict badge and the engine are untouched.** A pure `annotate()` has a node test asserting the verdict never changes.
- An operator hand-off block in the printable packet:
  - facts confirmed by the operator;
  - documents still missing (from the tracker);
  - where to go next: the scheme's offline application steps from the source plus the official link. **No office name is ever generated.**
- Shared-computer warning: in assisted mode the case isn't auto-saved, and the operator is prompted to export or clear it.
- Commit: `feat(assisted): operator annotations and hand-off summary`

### P1-B: Case file

- `lib/case.ts` (pure, plus thin storage helpers) defines `CaseFile{schema:"adhikaar-case", version:1, created_at, updated_at, answers, lang, snapshot:[{scheme_id, short_name, verdict}], documents_have, annotations, assisted}`. It has no name or ID-number fields.
- Opt-in "Save this case on this device" (`adhikaar-case-v1`), with a visible "Clear from this device" control.
- **Export:** a Blob download named `adhikaar-case-YYYY-MM-DD.json`.
- **Import:** a file input on `/check` and `/results` → `parseCaseFile()` with strict validation (schema/version, size cap, known answer keys, primitive values only) → re-assess.
- Move `diffVerdicts` out of `what-if.tsx` into `lib/verdict-diff.ts`, and extend it with unlocked / added / lost. What-if behaviour stays the same. A "What changed since <date>" panel shows on re-assessment.
- Node tests: export→import round trip; rejection of malformed, oversized and wrong-version files; diff classification.
- Commits:
  - `feat(case): local case file with export/import`
  - `feat(case): what changed since last check`

### P2

**Demo profiles.** `lib/demo-profiles.ts` defines:

1. widow, 62, rural UP, BPL, bank account, no other pension;
2. post-matric student, Lucknow (urban UP), income ₹1.8L, **category changed to OBC per Q9**;
3. street vendor, Kanpur, vending certificate, bank account.

A "Try a demo" row on `/check` links to `/results?p=<encodeAnswers>`. Nothing is stored.

**Graceful failure.** This already works today, but silently: the wizard path uses no LLM for verdicts, explainer failure falls back to templates, and translation failure falls back to English. Changes:

- `_llm_summaries` returns a `simplified` flag → `AgentState` → `AssessResponse.explanations_simplified`;
- the results page shows an "Explanations simplified" notice;
- on a free-text 502, the error state offers "Use the guided questions";
- test: patch `generate_structured_resilient` to raise, then assert verdicts and packet fields are unchanged and the flag is true.

**Commits**

- `feat(demo): one-click demo profiles`
- `feat(resilience): visible simplified-explanations notice`

### Evals, docs and copy (after features)

- **Evals:**
  - write ~8 UP personas into `evals/dataset.jsonl` **from official text before looking at engine output** (eligible / not_eligible / need_info);
  - rebuild the index;
  - run `python -m evals.run_eval --phase rules` with `PRIMARY_LLM=groq GROQ_MODEL=meta-llama/llama-4-scout-17b-16e-instruct`, keeping to the existing cache discipline;
  - old result files stay untouched.
- **i18n:** `en.ts` → `node scripts/i18n-export.mts` → `generate_locales.py` → `node scripts/i18n-coverage.mts`.
- **Generated docs:** regenerate `scripts/generate_rule_signoff.py` and `generate_scheme_data.py` output.
- **Site copy:** `layout.tsx` metadata (currently says "central government schemes"), home, about, how-it-works, trust.
- **README last,** rewritten fresh per section 5 of the brief:
  - recomputed counts;
  - new Mermaid nodes;
  - the new eval table;
  - `<REPO_URL>`;
  - no changelog wording.
- **Screenshots** via a browser if the stack runs; otherwise an exact list of the ones I need to retake.

## 4. Risks

1. The Python blocker stops every backend step; nothing backend-side can be verified until it's fixed.
2. Encoded-but-unverified rules become live verdicts because they're in `schemes/` (Q3). I sign them off before submission.
3. Official text is ambiguous or incomplete (Q5–Q7). These get reviewer notes and simplifications, never guesses.
4. UP need_more_info rows appear only if retrieval surfaces them, so the index rebuild is required.
5. Overlap: in UP, a BPL senior may see both central IGNOAPS and the UP old-age pension. Don't claim they're the same payment without source text. ValueHeadline only sums verified values, so there's no double-counted rupee total.
6. Translation quota: new strings may ship as English fallbacks, which the coverage script flags.
7. Shared CSC computers are a privacy risk. It's mitigated by opt-in save, a clear button and export-first in assisted mode.
8. `build_corpus` rewrites every corpus JSON. Verify existing files are byte-identical, and never hand-edit `fetched_at`.
9. Rate limit (10/min): case import, what-if and a language switch each re-assess. That's fine in normal use.

## 5. Verification (per item)

- `cd backend && uv run pytest && uv run ruff check .`
- `cd frontend && npm test && npm run lint && npm run build && node scripts/i18n-coverage.mts`
- **Manual walkthrough in a browser:** wizard → UP widow demo → packet (tracker, priority, steps, print preview, WhatsApp link) → assisted-mode annotation (verdict unchanged) → export case → clear → import → "what changed" panel. Check the catalog Central/State filter and badge too.
- **Eval run:** numbers reported against the expanded dataset. The sign-off doc lists every encoded UP rule.

---

# PART B: My answers and changes (final)

| # | Question | Answer |
|---|---|---|
| Q1 | Python DLL blocker | I'm fixing it myself. **No backend work until `uv run pytest` runs.** |
| Q2 | The earlier WIP (dataset bundle, trust page, nav, locales) | Commit it as its own commit(s) first, if not already done. |
| Q3 | Where new UP rules go | `rules/schemes/` with `review_status: encoded`. Keep a running list of every encoded rule for my sign-off. |
| Q4 | UP residency rule | Self_declared. |
| Q5 | upoaps residency | Cite the State-level listing, with a reviewer note. |
| Q6 | pmcup | Encode component 1; the rest go in simplifications. |
| Q7 | ksy "≤ 2 children" | Encode it; the twins exception goes in simplifications. |
| Q8 | Adding mgs | No. Keep 6 schemes. |
| Q9 | Demo persona 2 | An OBC student. |
| Q10 | Case save | Opt-in. |
| Q11 | Packet tracker | Replaces the ephemeral DocumentChecklist. |
| Q12 | LLM rewrite of steps | Skip it; render source steps only. |
| Q13 | `dataset/adhikaar-eligibility-v1` | Leave it as is. |

**Order of work**

WIP commit → P0-A → P0-B → P2 demo profiles → P1-A → P1-B → P2 simplified-explanations notice → evals, i18n, sign-off doc, site copy, README, screenshots.

If time runs short, cut P1-B's "what changed" panel first.

**Working rules**

- **After each item:**
  1. Run the verification commands from section 5 of Part A.
  2. Fix failures.
  3. Make a **local** commit.
  4. Give me a short summary, then **wait for me to say "continue"**.
- **Before committing any UP rule:** show me each rule's quoted clause next to its source URL.
- **Commits:** local only. Never push, change remotes, or edit `vercel.json`, `Dockerfile` or deploy scripts. No co-author or attribution trailers.
- **Scope:**
  - Never touch the rules engine's decision logic.
  - Never store personal data server-side.
  - Never edit provenance data (`fetched_at`, rule versions, sign-off notes, freshness files, old eval results).
  - Ask before adding any dependency.
  - Read `frontend/AGENTS.md` and the Next.js 16 docs it points to before frontend work.
- **Network access:** if your sandbox blocks a command that needs it (myScheme fetch, npm), tell me which one rather than working around it.

---

# PART C: What to do now

Don't write or change any code in this step.

1. **Read** `claude-code-prompt-adhikaar-bnb26.md` (the brief), `frontend/AGENTS.md`, and the files named in Part A that you need in order to judge progress.
2. **Inspect the folder:**
   - `git status`, `git log --oneline -30`, and `git diff --stat`;
   - look for every file the plan creates or changes, e.g.:
     - `backend/app/rules/application.py`
     - `backend/app/agent/states.py`
     - the new `SchemeResult` fields
     - `rules/schemes/{upoaps,wpup,dpyup,ksy,mpss,pmcup}.yaml`
     - `data/corpus/` entries for those slugs
     - `frontend/lib/{packet,case,verdict-diff,demo-profiles}.ts`
     - `components/assess/{application-packet,document-priority}.tsx`
     - the scheme-level badge
     - the `"test"` script in `package.json`
     - `frontend/tests/`
     - `tests/test_application_packet.py`
3. **Check the environment.** Does `cd backend && uv run pytest` run, and do `cd frontend && npm run lint && npm run build` pass? Report errors exactly.
4. **Reply with:**
   - **Done:** plan items fully complete (with the commit that did each one).
   - **Partial:** items started but unfinished. For each, what exists, what's missing, and whether any uncommitted work there looks broken. **Don't discard anything; recommend finish or revert and let me decide.**
   - **Not started:** the remaining items.
   - **Environment status:** backend and frontend.
   - **What you will do next:** the exact next item, the files you'll touch, and the tests you'll add.
   - **Questions,** if any.
5. **Wait for my OK** before making any changes.

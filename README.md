# अधिकार · Adhikaar

**Find out which Indian government schemes you can get, and why.**

[Open the site](https://adhikaar-frontend.vercel.app) · 357 schemes checked · 11 languages · no login

![Adhikaar home page](docs/screenshots/home.png)

A person answers a few plain questions. Each answer crosses out the schemes it rules out. At the end they get a plan, one office at a time: which papers to get at the tehsil, which forms to fill in at the service centre, what to ask at the bank. Every scheme in it shows what it asks for beside what the person said, the government's own sentence behind each condition, and what still has to be confirmed.

## Why it does not let an AI decide

The obvious build is a chatbot over scheme documents. I built that first and measured it. Given the right official text, the LLM still told a 62-year-old they could join PMJJBY, whose limit is 50. Over 92 checks it promised money people could not get 14 times.

For this job a wrong "yes" is the worst mistake: someone loses a day's wage travelling to an office to be refused. So eligibility is decided by rules. Each rule is one condition from the official page, stored next to the exact sentence and its link.

| | Rules, facts typed by hand | LLM reads the facts, rules decide | LLM decides |
| --- | ---: | ---: | ---: |
| Measured | Dec 2026 | Jul 2026 | Jul 2026 |
| Checks | 126 | 92 | 92 |
| Wrong "yes" | **0** | **0** | 14 |
| Wrong "no" | **0** | **0** | 14 |
| Left undecided | 4 | 8 | 14 |

The 126 checks cover the first 46 schemes only.

The 311 schemes added in December 2026 have a separate test. AI testers who saw only the official text, never a rule, wrote 788 people: for each scheme, someone who should get it and usually someone the text refuses. The first runs found five wrong answers in the rules, which are fixed. Now 709 come out right. Another 74 should be refused and are told "likely", next to the exact condition they fail. Five are left undecided and none is wrong. Two of the testers' own answers were wrong, because I had cut the application deadline from the text they were given; I corrected those and had two new people written. Nobody outside the project wrote or checked these cases, and because the rules were corrected against them, they are now regression tests too. Run it with `python -m evals.run_blind`.

For the first test, I wrote the test people and their correct answers myself, so this shows the rules do what I read in the official text. It does not show how often a real office would agree. The middle and right columns are older than the current rules. On a separate set of 15 checks in July, the middle version gave 1 wrong "yes".

## How it works

```mermaid
flowchart LR
    subgraph build["On my machine, when a rule changes"]
        SRC["Official page or PDF"] --> COR["data/corpus<br/>the text, with link and date"]
        COR --> YAML["app/rules/schemes<br/>rules in YAML, each with its sentence"]
        YAML --> PY["Python engine<br/>tests, evaluation"]
        YAML --> JSON["engine.json"]
    end
    subgraph phone["In the visitor's browser"]
        Q["One question at a time"] --> TS["TypeScript engine"]
        TS --> R["Result: scheme needs / you said"]
        TS -->|"what could still change?"| Q
    end
    JSON --> TS
    PY -.->|"111,134 verdicts must be identical"| TS
```

**The website has no server.** It is static files. The rules run in the browser, so a result appears as you answer and nothing you type is sent anywhere. The first version ran an LLM, an embedding model and a vector index on a 512 MB server, and ran out of memory before it could answer.

**Two engines, one meaning.** Rules are written and tested in Python and run in TypeScript. A test runs 307 people through 362 schemes in both and fails on the first difference in verdict, reason or missing fact.

**Three answers, not two.** A condition is met, not met or unknown. Unknown becomes a question. A question is asked only while some scheme still depends on it, so a farmer, a widow, a young mother and a student, tried in all 36 states and union territories, saw 24 to 32 of the 47.

**It says what it did not check.** Some official conditions have no sensible question ("your crop is notified this season"). While one is open, the best result is "likely", with that condition listed to confirm. A test fails if a scheme can ever say "all conditions met" with one open.

**Closed schemes stay closed.** Five schemes in the catalogue have ended, paused or been replaced. Each carries the official source that says so and is never offered.

**Results are trips, not a list.** Each scheme says where it is applied for, in [data/apply_places.yaml](data/apply_places.yaml), with the official words behind it. A test fails if those words are not on the official page. Where one pension rules out another, the plan says so.

**It says who read the rules.** AI wrote most of the rules, and I have read all 1,154 against the official text. When a rule is new or changed, its scheme goes back to "likely" at best, and the result says that no person has compared it yet. [docs/rule-signoff.md](docs/rule-signoff.md) lists whatever is still to read, beside its official sentence.

![Questions with the live list of schemes](docs/screenshots/check.png)

![A result as a road: one milestone per office, with the papers and forms to do there](docs/screenshots/result.png)

## Ask it from an AI assistant

`https://adhikaar-frontend.vercel.app/api/mcp` is an [MCP](https://modelcontextprotocol.io) server. Add that address to an assistant that takes remote MCP servers (in Claude it is called a custom connector). It needs no login. The [assistant page](https://adhikaar-frontend.vercel.app/assistant) on the site has the steps.

The assistant does the talking, in any language. The rules still do the deciding.

| Tool | What it returns |
| --- | --- |
| `check_schemes` | Matches, what to confirm first, and the three most useful questions to ask next |
| `explain_scheme` | Each rule for one scheme, whether it is met, and the official sentence |
| `scheme_details` | Papers and steps |
| `list_schemes` | Finds a scheme by name, category or state, and says if it is open, closed or not checked |

A scheduled check calls the live server every day the way an assistant would.

An assistant can still get things wrong, so the server is strict about what it accepts:

- Its inputs are built from the website's own questions. A test fails if the two differ.
- It refuses facts it does not know, and gives no verdict on facts that contradict each other.
- A missing fact becomes a question, never a guess. "Not sure" is not counted as "no".
- A test plays an assistant that knows nothing and follows `next_questions`. It must end with the same schemes as the website.

Unlike the website, this does send answers over the internet: to the assistant, and from it to this server. The server stores and logs none of them, and has no field for a name, phone or ID number.

## Agents that write rules, and what stops them

A new scheme starts with agents and ends with a person ([backend/app/pipeline/](backend/app/pipeline/), built on LangGraph):

```mermaid
flowchart LR
    P["Official page"] --> D["Drafter<br/>writes rules"]
    D --> C{"Code<br/>checks"}
    C -->|"problems"| D
    P --> T["Tester<br/>never sees the rules"]
    C --> X{"Same<br/>answers?"}
    T -->|"people it wrote"| X
    X -->|"no"| D
    X -->|"yes"| F["Code makes families<br/>that test one condition each"]
    F -->|"what does the page say?"| T
    X -->|"nothing left to test"| H["A person agrees<br/>to every rule"]
```

- **Code checks what can be proved.** Every quote must be on the page. Every limit must stand in the sentence quoted for it. Every official condition must be used, shown to confirm, or left out with a reason.
- **The tester cannot be told the rules.** Its prompts are built by functions that have no rule among their arguments.
- **Code looks for the family that breaks a rule.** "60 or older, or a widow, or any woman" looks right until a woman of 30 asks. So code searches for families where a single condition decides the answer, the MC/DC idea from aviation software, and the tester judges them by the page.
- **The drafter may object.** If it thinks the tester is wrong, it says why, and a person decides. [An example report](docs/agent-report-example.md).
- **Only a person can make rules live.** `review` shows each rule beside its sentence and refuses to run without a terminal. One "no" and nothing changes.

**Would it catch a bad draft?** I planted 568 faults, one at a time, in the rules of 100 schemes that I had read:

| Net | Faults caught |
| --- | ---: |
| Code checks | 30% |
| People the testers thought of | 47% |
| Families made by code | 62% |
| All three | **90%** |

The families were judged by the correct rules here, so this measures whether the right question gets asked. The weakest spot is a dropped alternative ("or a widow"), caught half the time.

**How good are the agents alone?** On 24 schemes drawn at random and kept apart while the pipeline was built, their rules gave 24,000 made-up families the same answer as the live rules 92.7% of the time. Another 4.0% were told "likely", next to the condition they fail, and 3.3% got a wrong answer. In 17 of the 24 schemes nobody did. Some of the rest are pages that lag behind a newer limit the live rules know.

The loop did not raise that score: the first drafts were already at 92.7%. It is there for the draft that is not. The tester agreed with the live rules on 67 of 81 made-up families, so it is a second opinion, not the truth. The model was Claude Sonnet 5.6, run through agents, not an API. Its answers are kept in the repository, so `python -m evals.run_pipeline` repeats the runs without a key. Running it on Gemini or Groq works from the same prompts and has not been measured.

The live rules are older than this pipeline. AI agents wrote most of them, and I read them all.

## Built for the phones people have

- On a phone the English home page is about 70 KB of fonts, 45 KB of pictures and 470 KB of scripts, a third of it the rules themselves. Each language downloads only its own typeface.
- All eleven languages use one typeface family drawn for Indian scripts, and fit a 360-pixel screen.
- Nothing people need to read is smaller than 15 px. Colour pairs are tested for contrast. Everything works from a keyboard.
- A result can be printed, sent on WhatsApp, or saved as a file and opened on another computer. Operator mode lets a helper at a Common Service Centre note which papers they have seen; it never changes a result.

![Bengali, Tamil and Hindi](docs/screenshots/languages.png)

## Limits

- 357 schemes: 160 central, 39 of Uttar Pradesh, and 3 to 6 of the best known in every other state and union territory. India has thousands more. "Does not fit" here never means no help exists.
- It believes what people type. Offices check papers.
- One person has read the rules. Nobody from a government office has.
- Some big state schemes are missing, because myScheme has no page for them: Delhi Lakshmi, Haryana's Lado Lakshmi, Tamil Nadu's Magalir Urimai Thogai, Telangana's Cheyutha pensions and others.
- Many state scholarships open once a year. The dates in the notes are for 2026-27 and will go stale.
- Every language except English was translated by machine and needs a native speaker.
- The official pages of the first 46 schemes were last compared with the stored text in July 2026. The others were fetched in December 2026. Where a newer source gives a wider limit than the page, the rule uses the wider one and the result says so.
- 175 more schemes were looked at and left out, because they had closed, been replaced, could not be checked with questions, or were less known than the ones chosen. [data/added_schemes.yaml](data/added_schemes.yaml) gives the reason for each.
- This is information, not legal advice.

## Run it

The site (Node 22.18 or newer):

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
npm test
```

The rules and the evaluation (Python 3.11, [uv](https://docs.astral.sh/uv/)):

```bash
cd backend
uv sync
uv run python -m pytest -m "not slow"
uv run python -m evals.run_rules_only        # the first column of the table; no API key needed
uv run python -m evals.run_blind             # the people written without seeing the rules
uv run python -m evals.run_pipeline          # the rule-writing agents, from recorded answers
uv run python -m evals.run_faults            # planted faults, about 4 minutes
```

To draft rules for a scheme in `data/corpus` (needs `GROQ_API_KEY` or `GEMINI_API_KEY` in `.env`), then read them:

```bash
uv run python -m app.pipeline draft <scheme_id>
uv run python -m app.pipeline review <scheme_id>
```

After changing a rule in `backend/app/rules/schemes/`, from `backend/`:

```bash
uv run python ../scripts/generate_scheme_data.py       # what the site runs on
uv run python ../scripts/generate_parity_fixtures.py   # the two-engine test
uv run python ../scripts/generate_rule_signoff.py      # the review list
uv run python ../scripts/build_dataset.py              # the public dataset
```

Tests fail if any of the first, second or fourth is forgotten.

The pictures are drawn in code: `scripts/art/draw.mjs`.

### Where things are

```
backend/app/rules/       the engine and one YAML file per scheme
backend/app/pipeline/    the agents that draft and test rules, and the review by a person
backend/app/extraction/  the one-shot drafter from July, before the pipeline
backend/app/agent/       the free-text pipeline behind the July numbers; the site does not use it
backend/evals/           labelled people, metrics, past runs
frontend/lib/engine/     the TypeScript engine, question picker, side-by-side facts
frontend/lib/mcp/        the MCP server: inputs, tools, rules for assistants
frontend/app/            pages
data/corpus/             official text as fetched, with links and dates
dataset/                 the rules and people as an open dataset (CC BY 4.0)
```

To deploy, point Vercel at `frontend/`. It needs no environment variables.

## Next

1. Test people written by someone outside the project, such as a service-centre operator.
2. About 50 real users, and what stopped them.
3. The big state schemes that myScheme has no page for.

## Sources

Scheme text belongs to the Government of India and the state governments and comes from public official pages, mostly [myScheme](https://www.myscheme.gov.in/), with links and dates kept. Anek typeface: SIL Open Font License.

# अधिकार · Adhikaar

**Find out which Indian government schemes you can get, and why.**

[Open the site](https://adhikaar-frontend.vercel.app) · 200 schemes checked · 11 languages · no login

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

The 126 checks cover the first 46 schemes only. The 154 added in December 2026 have no labelled test people yet.

I wrote the test people and their correct answers myself, so this shows the rules do what I read in the official text. It does not show how often a real office would agree. The middle and right columns are older than the current rules. On a separate set of 15 checks in July, the middle version gave 1 wrong "yes".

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
    PY -.->|"62,935 verdicts must be identical"| TS
```

**The website has no server.** It is static files. The rules run in the browser, so a result appears as you answer and nothing you type is sent anywhere. The first version ran an LLM, an embedding model and a vector index on a 512 MB server, and ran out of memory before it could answer.

**Two engines, one meaning.** Rules are written and tested in Python and run in TypeScript. A test runs 307 people through 205 schemes in both and fails on the first difference in verdict, reason or missing fact.

**Three answers, not two.** A condition is met, not met or unknown. Unknown becomes a question. A question is asked only while some scheme still depends on it, so nine sample people saw 23 to 31 of the 47.

**It says what it did not check.** Some official conditions have no sensible question ("your crop is notified this season"). While one is open, the best result is "likely", with that condition listed to confirm. A test fails if a scheme can ever say "all conditions met" with one open.

**Closed schemes stay closed.** Five schemes in the catalogue have ended, paused or been replaced. Each carries the official source that says so and is never offered.

**Results are trips, not a list.** Each scheme says where it is applied for, in [data/apply_places.yaml](data/apply_places.yaml), with the official words behind it. A test fails if those words are not on the official page. Where one pension rules out another, the plan says so.

**It says who read the rules.** A person has read the rules of 46 schemes against the official text. AI wrote the rules of the other 154, and AI checked them twice against the same text; no person has read them yet. For those schemes the best result is "likely", and the result says that no person has compared the rules. [docs/rule-signoff.md](docs/rule-signoff.md) lists the 393 rules still to read, each beside its official sentence.

![Questions with the live list of schemes](docs/screenshots/check.png)

![A result as a road: one milestone per office, with the papers and forms to do there](docs/screenshots/result.png)

## Ask it from an AI assistant

`https://adhikaar-frontend.vercel.app/api/mcp` is an [MCP](https://modelcontextprotocol.io) server. Add that address to an assistant that takes remote MCP servers (in Claude it is called a custom connector). It needs no login.

The assistant does the talking, in any language. The rules still do the deciding.

| Tool | What it returns |
| --- | --- |
| `check_schemes` | Matches, what to confirm first, and the three most useful questions to ask next |
| `explain_scheme` | Each rule for one scheme, whether it is met, and the official sentence |
| `scheme_details` | Papers and steps |
| `list_schemes` | Finds a scheme by name, and says if it is open, closed or not checked |

An assistant can still get things wrong, so the server is strict about what it accepts:

- Its inputs are built from the website's own questions. A test fails if the two differ.
- It refuses facts it does not know, and gives no verdict on facts that contradict each other.
- A missing fact becomes a question, never a guess. "Not sure" is not counted as "no".
- A test plays an assistant that knows nothing and follows `next_questions`. It must end with the same schemes as the website.

Unlike the website, this does send answers over the internet: to the assistant, and from it to this server. The server stores and logs none of them, and has no field for a name, phone or ID number.

## Built for the phones people have

- On a phone the English home page is about 70 KB of fonts, 45 KB of pictures and 375 KB of scripts. Each language downloads only its own typeface.
- All eleven languages use one typeface family drawn for Indian scripts, and fit a 360-pixel screen.
- Nothing people need to read is smaller than 15 px. Colour pairs are tested for contrast. Everything works from a keyboard.
- A result can be printed, sent on WhatsApp, or saved as a file and opened on another computer. Operator mode lets a helper at a Common Service Centre note which papers they have seen; it never changes a result.

![Bengali, Tamil and Hindi](docs/screenshots/languages.png)

## Limits

- 200 schemes: central ones and Uttar Pradesh. India has thousands more. "Does not fit" here never means no help exists.
- It believes what people type. Offices check papers.
- One person has read the rules of 46 schemes. Nobody has read the other 154, and nobody from a government office has read any.
- Every language except English was translated by machine and needs a native speaker.
- The official pages of the first 46 schemes were last compared with the stored text in July 2026. The other 154 were fetched in December 2026.
- 54 more schemes were looked at and left out, because they had closed, been replaced or could not be checked with questions. [data/added_schemes.yaml](data/added_schemes.yaml) gives the reason for each.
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
backend/app/extraction/  LLM drafts of new rules, kept apart from the live rules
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

1. A person reads the 393 new rules.
2. A larger test set, written by someone else, that covers the new schemes.
3. Agents that draft rules for more states from official pages.

## Sources

Scheme text belongs to the Government of India and the Government of Uttar Pradesh and comes from public official pages, mostly [myScheme](https://www.myscheme.gov.in/), with links and dates kept. Anek typeface: SIL Open Font License.

"""The loop: draft, check, test, compare, probe, revise.

        draft --> check --> test --> compare --> probe --> compare --> finish
                  |  ^                 |                      |
                  v  |                 |                      |
                  revise <-------------+----------------------+

The tester first writes people of its own. Once the rules agree with those, code
looks for families that put single conditions to the test, and the tester says
what the page makes of them. It is never told what the rules said.

Half of the tester's people are held back. The drafter never hears about them,
so how the rules treat them at the end is a fair score for this scheme.
"""

from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from app.ingestion.models import CorpusDoc
from app.pipeline import prompts
from app.pipeline.checks import build, home_state, problems_with, problems_with_person
from app.pipeline.compare import Outcome, outcome
from app.pipeline.llm import Model, ask
from app.pipeline.models import Dispute, Draft, Judgements, People, Person, Revision
from app.pipeline.page import on_page
from app.pipeline.probe import probes
from app.rules.engine import SchemeRules

MAX_REVISIONS = 5
MAX_PROBES = 2
MADE_UP = "A made-up family"
SAID: dict[Outcome, str] = {
    "wrong_no": "refused",
    "wrong_yes": "accepted, and nothing shown to them quotes that sentence",
    "undecided": "cannot decide, because a rule needs a fact this person was not asked",
}


class Step(TypedDict):
    did: str
    found: list[str]


class Run(TypedDict, total=False):
    doc: CorpusDoc
    model: Model
    draft: Draft
    first: Draft
    scheme: SchemeRules | None
    problems: list[str]
    people: list[Person]
    hidden: list[int]  # numbers of the people held back from the drafter
    disputes: list[Dispute]
    disagreements: list[tuple[int, Person, str]]
    revisions: int
    probed: list[Draft]  # the drafts that have been put to the test this way
    steps: list[Step]


def _step(run: Run, did: str, found: list[str]) -> list[Step]:
    return [*run["steps"], {"did": did, "found": found}]


def draft(run: Run) -> Run:
    doc = run["doc"]
    made = ask(run["model"], "drafter", doc.scheme_id, prompts.draft_prompt(doc), Draft)
    count = f"{len(made.rules)} rules, {len(made.checks)} checks"
    return {"draft": made, "first": made, "steps": _step(run, f"draft: {count}", [])}


def check(run: Run) -> Run:
    scheme, _ = build(run["draft"], run["doc"])
    problems = problems_with(run["draft"], run["doc"])
    return {"scheme": scheme, "problems": problems, "steps": _step(run, "check", problems)}


def test(run: Run) -> Run:
    """Ask for people, once more if some do not fit, then drop what still does not."""
    doc = run["doc"]
    prompt = prompts.test_prompt(doc)
    people = ask(run["model"], "tester", doc.scheme_id, prompt, People).people
    wrong = _misfits(people, doc)
    if wrong:
        prompt = prompts.test_again_prompt(doc, people, [f"person {n}: {p}" for n, p in wrong])
        people = ask(run["model"], "tester", doc.scheme_id, prompt, People).people
        misfits = {n for n, _ in _misfits(people, doc)}
        people = [p for n, p in enumerate(people, 1) if n not in misfits]
    seen: set[str] = set()
    hidden = []
    for n, p in enumerate(people, 1):
        if p.answer in seen:  # the first "yes" and the first "no" are shown to the drafter
            hidden.append(n)
        seen.add(p.answer)
    found = [f"{p.answer}: {p.who}" for p in people]
    return {"people": people, "hidden": hidden, "steps": _step(run, "test", found)}


def _misfits(people: list[Person], doc: CorpusDoc) -> list[tuple[int, str]]:
    return [(n, p) for n, one in enumerate(people, 1) for p in problems_with_person(one, doc)]


def judge(scheme: SchemeRules, person: Person) -> Outcome:
    return outcome(scheme, person.facts, person.answer, person.because)


def compare(run: Run) -> Run:
    settled = {d.person for d in run["disputes"]} | set(run["hidden"])
    apart = [
        (n, person, SAID[result])
        for n, person in enumerate(run["people"], 1)
        if n not in settled and (result := judge(run["scheme"], person)) in SAID
    ]
    found = [f"person {n} should be {p.answer}, {said}" for n, p, said in apart]
    return {"disagreements": apart, "steps": _step(run, "compare", found)}


def probe(run: Run) -> Run:
    doc, people = run["doc"], run["people"]
    seeds = [
        p.facts for n, p in enumerate(people, 1) if p.answer == "yes" and n not in run["hidden"]
    ]
    families = probes(run["scheme"], home_state(run["scheme"]), seeds)
    done = {"probed": [*run["probed"], run["draft"]]}
    if not families:
        return {**done, "steps": _step(run, "probe", [])}
    prompt = prompts.judge_prompt(doc, families)
    said = ask(run["model"], "tester", doc.scheme_id, prompt, Judgements).judgements
    new = [
        Person(who=MADE_UP, facts=families[j.family - 1], answer=j.answer, because=j.because)
        for j in said
        if j.answer != "unsure" and 1 <= j.family <= len(families) and on_page(j.because, doc)
    ]
    did = f"probe: {len(families)} families, {len(new)} settled by the page"
    return {**done, "people": [*people, *new], "steps": _step(run, did, [])}


def revise(run: Run) -> Run:
    doc = run["doc"]
    apart = run["disagreements"]
    prompt = prompts.revise_prompt(doc, run["draft"], run["problems"], apart)
    made = ask(run["model"], "drafter", doc.scheme_id, prompt, Revision)
    # Only someone the drafter was shown can be disputed.
    new = [d for d in made.disputes if d.person in {n for n, _, _ in apart}]
    return {
        "draft": made.draft,
        "disputes": [*run["disputes"], *new],
        "disagreements": [],
        "revisions": run["revisions"] + 1,
        "steps": _step(run, "revise", [f"disputes person {d.person}: {d.reason}" for d in new]),
    }


def _after_check(run: Run) -> str:
    if run["problems"] and run["revisions"] < MAX_REVISIONS:
        return "revise"
    if run["scheme"] is None:
        return "finish"
    return "compare" if "people" in run else "test"


def _after_compare(run: Run) -> str:
    if run["disagreements"]:
        return "revise" if run["revisions"] < MAX_REVISIONS else "finish"
    fresh = run["draft"] not in run["probed"] and len(run["probed"]) < MAX_PROBES
    return "probe" if fresh else "finish"


def _graph():
    graph = StateGraph(Run)
    for node in (draft, check, test, compare, probe, revise):
        graph.add_node(node.__name__, node)
    graph.add_edge(START, "draft")
    graph.add_edge("draft", "check")
    graph.add_conditional_edges(
        "check", _after_check,
        {"revise": "revise", "test": "test", "compare": "compare", "finish": END},
    )  # fmt: skip
    graph.add_edge("test", "compare")
    graph.add_conditional_edges(
        "compare", _after_compare, {"revise": "revise", "probe": "probe", "finish": END}
    )
    graph.add_edge("probe", "compare")
    graph.add_edge("revise", "check")
    return graph.compile()


def run_pipeline(doc: CorpusDoc, model: Model) -> Run:
    start: Run = {
        "doc": doc, "model": model, "disputes": [], "disagreements": [],
        "hidden": [], "revisions": 0, "probed": [], "steps": [],
    }  # fmt: skip
    return _graph().invoke(start, {"recursion_limit": 60})


def needs_attention(run: Run) -> list[str]:
    """What a person has to settle before these rules could go anywhere."""
    if run["scheme"] is None:
        return ["The drafter found no rule that can run.", *run["problems"]]
    out = list(run["problems"])
    out += [f"person {n}: {said}" for n, _, said in run["disagreements"]]
    out += [f"the drafter disputes person {d.person}: {d.reason}" for d in run["disputes"]]
    for n in run["hidden"]:
        if (result := judge(run["scheme"], run["people"][n - 1])) in SAID:
            out.append(
                f"held-back person {n} should be {run['people'][n - 1].answer}, {SAID[result]}"
            )
    return out

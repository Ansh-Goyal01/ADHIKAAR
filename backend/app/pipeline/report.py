"""One page per scheme for the person who has to decide."""

from app.pipeline.graph import Run, judge, needs_attention
from app.rules.engine import Condition

_OPS = {"eq": "is", "ne": "is not", "gt": ">", "gte": "≥", "lt": "<", "lte": "≤"}


def in_words(condition: Condition) -> str:
    if condition.any is not None:
        return "(" + " OR ".join(map(in_words, condition.any)) + ")"
    if condition.all is not None:
        return "(" + " AND ".join(map(in_words, condition.all)) + ")"
    value = (
        {True: "yes", False: "no"}.get(condition.value)
        if isinstance(condition.value, bool)
        else condition.value
    )  # noqa: E501
    return f"{condition.field} {_OPS[condition.op]} {value}"


def report(run: Run) -> str:
    doc, scheme = run["doc"], run["scheme"]
    todo = needs_attention(run)
    lines = [
        f"# {doc.name}",
        "",
        f"[Official page]({doc.page_url}), read on {doc.fetched_at[:10]}.",
        "",
    ]
    lines += ["**Settle these first.**", "", *[f"- {t}" for t in todo], ""] if todo else [
        "Code found no problem, and the rules agree with the tester.", ""]  # fmt: skip
    if scheme:
        lines += ["## Rules", ""]
        for rule in scheme.rules:
            lines += [
                f"- **{rule.kind}** `{in_words(rule.when)}`",
                f"  > {' '.join(rule.clause.split())}",
            ]
        if scheme.checks:
            lines += ["", "## Shown to confirm", ""]
        for c in scheme.checks:
            hidden = f" (hidden when `{in_words(c.skip_when)}`)" if c.skip_when else ""
            lines += [f"- {c.text}{hidden}", f"  > {' '.join(c.clause.split())}"]
    if run["draft"].left_out:
        lines += ["", "## Left out", ""]
        lines += [f"- {' '.join(x.sentence.split())} ({x.reason})" for x in run["draft"].left_out]
    if scheme and "people" in run:
        lines += [
            "",
            "## The tester's people",
            "",
            "| | Who | Page | Rules | |",
            "| --- | --- | --- | --- | --- |",
        ]
        for n, p in enumerate(run["people"], 1):
            held = "held back" if n in run["hidden"] else ""
            lines.append(f"| {n} | {p.who} | {p.answer} | {judge(scheme, p)} | {held} |")
    lines += ["", "## How it went", ""]
    for step in run["steps"]:
        lines.append(f"1. {step['did']}" + (f" ({len(step['found'])})" if step["found"] else ""))
        lines += [f"   - {f}" for f in step["found"]]
    return "\n".join(lines) + "\n"

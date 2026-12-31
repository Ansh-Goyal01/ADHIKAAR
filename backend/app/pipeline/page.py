"""The official page as the agents see it, and exact matching against it."""

import re

from app.ingestion.models import CorpusDoc

SECTIONS = (
    "details", "benefits", "eligibility", "exclusions", "application", "documents", "faq",
)  # fmt: skip
CONDITION_SECTIONS = ("eligibility", "exclusions")
_LINK = re.compile(r"\[([^\]]+)\]\([^)]*\)")
_PIECE = re.compile(r"(?<=[.;:])\s+| - |\n")
_BULLET = re.compile(r"^\s*(?:[-*•>]|\d+[.)]|[a-z][.)]|\([a-z0-9]+\))\s+", re.I)
# Shorter pieces match by accident ("Yes.", "Age").
MIN_LETTERS = 12
_TITLE = re.compile(r"[*_]+[^*_.]+[*_]+$")  # "**Eligibility Criteria**"


def page_text(doc: CorpusDoc) -> str:
    parts = [(name, doc.sections.get(name, "").strip()) for name in SECTIONS]
    return "\n\n".join(f"## {name}\n{body}" for name, body in parts if body)


def letters(text: str) -> str:
    """Letters and digits only, so spacing, bullets and links do not matter."""
    return re.sub(r"[^a-z0-9₹%]+", "", _LINK.sub(r"\1", text).lower())


def pieces(text: str) -> list[str]:
    found = (letters(piece) for piece in _PIECE.split(text))
    return [piece for piece in found if len(piece) >= MIN_LETTERS]


def on_page(quote: str, doc: CorpusDoc) -> bool:
    """Whether the words are really there: whole, or sentence by sentence."""
    source = letters(" ".join(doc.sections.values()))
    whole = letters(quote)
    if len(whole) < MIN_LETTERS:
        return bool(whole) and whole in source
    return whole in source or all(
        letters(piece) in source for piece in _PIECE.split(quote) if letters(piece)
    )


def same_sentence(a: str, b: str) -> bool:
    """Whether two quotes rest on the same official words."""
    one, two = letters(a), letters(b)
    if min(len(one), len(two)) >= MIN_LETTERS and (one in two or two in one):
        return True
    return any(p in two for p in pieces(a)) or any(p in one for p in pieces(b))


def conditions(doc: CorpusDoc) -> list[str]:
    """Every line of the page that states who can and cannot get the scheme."""
    out = []
    for name in CONDITION_SECTIONS:
        for line in doc.sections.get(name, "").split("\n"):
            text = _BULLET.sub("", line).strip()
            heading = text.startswith("#") or text.rstrip("*_- ").endswith(":")
            heading = heading or (_TITLE.match(text) is not None and len(text.split()) <= 6)
            if not heading and len(letters(text)) >= MIN_LETTERS:
                out.append(text)
    return list(dict.fromkeys(out))

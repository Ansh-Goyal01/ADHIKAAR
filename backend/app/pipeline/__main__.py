"""python -m app.pipeline draft <scheme_id> ...   agents write and test rules
python -m app.pipeline review <scheme_id>       a person reads them, rule by rule

The scheme's page must be in data/corpus (python -m app.ingestion fetch, then build).
"""

import argparse

from app.extraction.propose import PROPOSED_DIR
from app.ingestion.corpus import load_corpus
from app.pipeline.graph import needs_attention, run_pipeline
from app.pipeline.llm import Live
from app.pipeline.report import report
from app.pipeline.review import as_yaml, review


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="app.pipeline", description=__doc__, formatter_class=argparse.RawTextHelpFormatter
    )
    parser.add_argument("step", choices=["draft", "review"])
    parser.add_argument("schemes", nargs="+")
    args = parser.parse_args()
    if args.step == "review":
        return sum(not review(PROPOSED_DIR / "agents" / f"{s}.yaml") for s in args.schemes)

    corpus = {doc.scheme_id: doc for doc in load_corpus()}
    if unknown := [s for s in args.schemes if s not in corpus]:
        parser.error(f"not in data/corpus: {', '.join(unknown)}")
    out = PROPOSED_DIR / "agents"
    out.mkdir(parents=True, exist_ok=True)
    model = Live()
    for scheme_id in args.schemes:
        run = run_pipeline(corpus[scheme_id], model)
        (out / f"{scheme_id}.md").write_text(report(run), encoding="utf-8")
        if run["scheme"]:
            (out / f"{scheme_id}.yaml").write_text(as_yaml(run["scheme"]), encoding="utf-8")
        todo = needs_attention(run)
        print(f"{scheme_id}: {f'{len(todo)} things to settle' if todo else 'ready to read'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

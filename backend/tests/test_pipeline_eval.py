"""The recorded agent runs still happen exactly as measured."""

import json

from app.pipeline.graph import needs_attention
from app.pipeline.llm import Recorded
from evals.run_faults import RESULT as FAULTS
from evals.run_pipeline import ANSWERS, DEVELOPMENT, RESULT, run_all, sample


def test_every_recorded_run_replays_to_the_published_figures():
    model = Recorded(ANSWERS)
    runs, waiting = run_all(model)
    assert waiting == [], (
        "a prompt or a check changed: record new answers, see evals/run_pipeline.py"
    )
    published = json.loads(RESULT.read_text(encoding="utf-8"))
    assert published["schemes"] == len(runs)
    assert published["revisions"] == sum(run["revisions"] for run in runs)
    assert published["disputed_people"] == sum(len(run["disputes"]) for run in runs)
    assert published["ready_to_read"] == sum(not needs_attention(run) for run in runs)
    assert model.used == set(ANSWERS.rglob("*.json")), "answers nobody asks for any more"


def test_the_schemes_we_learned_from_are_not_the_ones_we_measure():
    assert not DEVELOPMENT & set(sample())
    assert len(DEVELOPMENT) == 30


def test_the_nets_overlap_enough_to_catch_most_planted_faults():
    found = json.loads(FAULTS.read_text(encoding="utf-8"))["all"]
    assert found["any"] / found["planted"] > 0.85

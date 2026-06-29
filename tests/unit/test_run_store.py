"""Unit tests for RunStore."""

import tempfile
from pathlib import Path

from src.data.run_store import RunStore
from src.models.run import Run, RunStatus


def test_save_and_load(tmp_path):
    store = RunStore(tmp_path / "runs.jsonl")
    run = Run(recipe_name="test-recipe")
    run.finish(RunStatus.COMPLETED)
    store.save(run)

    loaded = store.load_all()
    assert len(loaded) == 1
    assert loaded[0].id == run.id
    assert loaded[0].status == RunStatus.COMPLETED


def test_load_empty_file(tmp_path):
    store = RunStore(tmp_path / "runs.jsonl")
    assert store.load_all() == []


def test_multiple_runs(tmp_path):
    store = RunStore(tmp_path / "runs.jsonl")
    for i in range(5):
        r = Run(recipe_name=f"recipe-{i}")
        r.finish(RunStatus.COMPLETED)
        store.save(r)

    assert len(store.load_all()) == 5

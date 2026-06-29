"""Persistent storage for Run records (newline-delimited JSON)."""

from __future__ import annotations

import json
import logging
from pathlib import Path

from src.models.run import Run

logger = logging.getLogger(__name__)


class RunStore:
    def __init__(self, path: str | Path = "logs/runs.jsonl") -> None:
        self._path = Path(path)
        self._path.parent.mkdir(parents=True, exist_ok=True)

    def save(self, run: Run) -> None:
        with self._path.open("a") as fh:
            fh.write(run.model_dump_json() + "\n")
        logger.debug("saved run %s to %s", run.id, self._path)

    def load_all(self) -> list[Run]:
        if not self._path.exists():
            return []
        runs: list[Run] = []
        with self._path.open() as fh:
            for line in fh:
                line = line.strip()
                if line:
                    runs.append(Run.model_validate(json.loads(line)))
        return runs

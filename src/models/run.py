"""Run record — captures parameters and outcome of a single recipe execution."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from enum import Enum

from pydantic import BaseModel, Field


class RunStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    ABORTED = "aborted"


class Run(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    recipe_name: str
    started_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    finished_at: datetime | None = None
    status: RunStatus = RunStatus.PENDING
    notes: str = ""
    error: str | None = None

    def finish(self, status: RunStatus, error: str | None = None) -> None:
        self.finished_at = datetime.now(timezone.utc)
        self.status = status
        self.error = error

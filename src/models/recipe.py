"""Recipe data model — a parameterised sequence of dip/hold/withdraw steps."""

from __future__ import annotations

from enum import Enum
from typing import Sequence

from pydantic import BaseModel, Field, model_validator


class StepType(str, Enum):
    DIP = "dip"
    HOLD = "hold"
    WITHDRAW = "withdraw"


class Step(BaseModel):
    type: StepType
    speed_mm_s: float | None = Field(None, gt=0)
    depth_mm: float | None = Field(None, ge=0)
    duration_s: float | None = Field(None, ge=0)

    @model_validator(mode="after")
    def _validate_fields(self) -> "Step":
        if self.type in (StepType.DIP, StepType.WITHDRAW) and self.speed_mm_s is None:
            raise ValueError(f"{self.type} step requires speed_mm_s")
        if self.type == StepType.DIP and self.depth_mm is None:
            raise ValueError("dip step requires depth_mm")
        if self.type == StepType.HOLD and self.duration_s is None:
            raise ValueError("hold step requires duration_s")
        return self


class Recipe(BaseModel):
    name: str
    description: str = ""
    cycles: int = Field(1, ge=1)
    steps: Sequence[Step]

    @model_validator(mode="after")
    def _at_least_one_step(self) -> "Recipe":
        if not self.steps:
            raise ValueError("recipe must contain at least one step")
        return self

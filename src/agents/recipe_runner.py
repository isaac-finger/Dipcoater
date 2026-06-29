"""Executes a Recipe against a MotorController, tracking state in a Run."""

from __future__ import annotations

import logging
import time

from src.hardware.motor import MotorController
from src.models.recipe import Recipe, Step, StepType
from src.models.run import Run, RunStatus

logger = logging.getLogger(__name__)


class RecipeRunner:
    def __init__(self, motor: MotorController) -> None:
        self._motor = motor

    def execute(self, recipe: Recipe, run: Run) -> Run:
        run.status = RunStatus.RUNNING
        logger.info("starting recipe '%s' (run %s, %d cycle(s))", recipe.name, run.id, recipe.cycles)
        try:
            for cycle in range(1, recipe.cycles + 1):
                logger.info("cycle %d/%d", cycle, recipe.cycles)
                for step in recipe.steps:
                    self._execute_step(step)
            run.finish(RunStatus.COMPLETED)
            logger.info("recipe '%s' completed successfully", recipe.name)
        except Exception as exc:
            run.finish(RunStatus.FAILED, error=str(exc))
            logger.error("recipe '%s' failed: %s", recipe.name, exc)
            self._motor.stop()
        return run

    # ------------------------------------------------------------------

    def _execute_step(self, step: Step) -> None:
        if step.type == StepType.DIP:
            logger.debug("DIP to %.2f mm @ %.2f mm/s", step.depth_mm, step.speed_mm_s)
            self._motor.move_to(step.depth_mm, step.speed_mm_s)
        elif step.type == StepType.HOLD:
            logger.debug("HOLD for %.2f s", step.duration_s)
            time.sleep(step.duration_s)
        elif step.type == StepType.WITHDRAW:
            logger.debug("WITHDRAW to 0 mm @ %.2f mm/s", step.speed_mm_s)
            self._motor.move_to(0.0, step.speed_mm_s)

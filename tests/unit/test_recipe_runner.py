"""Unit tests for RecipeRunner using a mock motor."""

from unittest.mock import MagicMock, patch

from src.agents.recipe_runner import RecipeRunner
from src.models.recipe import Recipe
from src.models.run import Run, RunStatus


def make_recipe(cycles: int = 1) -> Recipe:
    return Recipe.model_validate({
        "name": "test",
        "cycles": cycles,
        "steps": [
            {"type": "dip",      "speed_mm_s": 10.0, "depth_mm": 50.0},
            {"type": "hold",     "duration_s": 0.0},
            {"type": "withdraw", "speed_mm_s": 5.0},
        ],
    })


@patch("src.agents.recipe_runner.time.sleep")
def test_successful_run(mock_sleep):
    motor = MagicMock()
    runner = RecipeRunner(motor)
    run = Run(recipe_name="test")
    result = runner.execute(make_recipe(), run)
    assert result.status == RunStatus.COMPLETED
    assert result.finished_at is not None


@patch("src.agents.recipe_runner.time.sleep")
def test_multi_cycle_run(mock_sleep):
    motor = MagicMock()
    runner = RecipeRunner(motor)
    run = Run(recipe_name="test")
    runner.execute(make_recipe(cycles=3), run)
    assert motor.move_to.call_count == 6  # 2 moves × 3 cycles


@patch("src.agents.recipe_runner.time.sleep")
def test_motor_error_marks_run_failed(mock_sleep):
    motor = MagicMock()
    motor.move_to.side_effect = RuntimeError("serial disconnected")
    runner = RecipeRunner(motor)
    run = Run(recipe_name="test")
    result = runner.execute(make_recipe(), run)
    assert result.status == RunStatus.FAILED
    assert "serial disconnected" in result.error

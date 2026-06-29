"""Unit tests for the Recipe model."""

import pytest
from pydantic import ValidationError

from src.models.recipe import Recipe, Step, StepType


def make_full_recipe(**overrides):
    data = {
        "name": "Basic dip",
        "cycles": 1,
        "steps": [
            {"type": "dip",      "speed_mm_s": 10.0, "depth_mm": 50.0},
            {"type": "hold",     "duration_s": 30.0},
            {"type": "withdraw", "speed_mm_s": 5.0},
        ],
        **overrides,
    }
    return Recipe.model_validate(data)


def test_valid_recipe():
    recipe = make_full_recipe()
    assert recipe.name == "Basic dip"
    assert len(recipe.steps) == 3


def test_recipe_requires_steps():
    with pytest.raises(ValidationError):
        Recipe.model_validate({"name": "empty", "cycles": 1, "steps": []})


def test_dip_step_requires_depth():
    with pytest.raises(ValidationError):
        Step.model_validate({"type": "dip", "speed_mm_s": 5.0})


def test_hold_step_requires_duration():
    with pytest.raises(ValidationError):
        Step.model_validate({"type": "hold"})


def test_withdraw_step_requires_speed():
    with pytest.raises(ValidationError):
        Step.model_validate({"type": "withdraw"})


def test_cycles_must_be_positive():
    with pytest.raises(ValidationError):
        make_full_recipe(cycles=0)

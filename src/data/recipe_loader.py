"""Load Recipe objects from YAML files."""

from __future__ import annotations

from pathlib import Path

import yaml

from src.models.recipe import Recipe


def load_recipe(path: str | Path) -> Recipe:
    path = Path(path)
    with path.open() as fh:
        data = yaml.safe_load(fh)
    return Recipe.model_validate(data)


def load_all_recipes(directory: str | Path = "config/recipes") -> list[Recipe]:
    directory = Path(directory)
    if not directory.exists():
        return []
    return [
        load_recipe(p)
        for p in sorted(directory.glob("*.yaml"))
    ]

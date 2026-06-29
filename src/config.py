"""Configuration loader — merges default.yaml with an optional local override."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import yaml

_CONFIG_DIR = Path(__file__).parent.parent / "config"


def load(override_path: str | None = None) -> dict[str, Any]:
    """Return merged configuration dict.

    Loads config/default.yaml first, then deep-merges config/local.yaml (if it
    exists) or the file at *override_path*.
    """
    cfg = _read(_CONFIG_DIR / "default.yaml")

    local = Path(override_path) if override_path else _CONFIG_DIR / "local.yaml"
    if local.exists():
        _deep_merge(cfg, _read(local))

    env_port = os.environ.get("DIPCOATER_SERIAL_PORT")
    if env_port:
        cfg.setdefault("serial", {})["port"] = env_port

    return cfg


def _read(path: Path) -> dict[str, Any]:
    with path.open() as fh:
        return yaml.safe_load(fh) or {}


def _deep_merge(base: dict, override: dict) -> None:
    for key, val in override.items():
        if isinstance(val, dict) and isinstance(base.get(key), dict):
            _deep_merge(base[key], val)
        else:
            base[key] = val

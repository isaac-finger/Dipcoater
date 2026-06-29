"""Motor controller abstraction.

All physical hardware calls are routed through this class so tests can inject
a mock without touching real serial ports.
"""

from __future__ import annotations

import logging
from typing import Protocol

logger = logging.getLogger(__name__)


class MotorBackend(Protocol):
    """Minimal interface a backend must satisfy."""

    def send(self, command: str) -> str: ...
    def close(self) -> None: ...


class MotorController:
    """High-level motor controller used by the recipe runner."""

    def __init__(self, backend: MotorBackend, cfg: dict) -> None:
        self._backend = backend
        self._max_speed: float = cfg.get("max_speed_mm_s", 100.0)
        self._position_mm: float = 0.0

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def move_to(self, position_mm: float, speed_mm_s: float) -> None:
        speed_mm_s = min(speed_mm_s, self._max_speed)
        logger.debug("move_to pos=%.2f mm speed=%.2f mm/s", position_mm, speed_mm_s)
        response = self._backend.send(f"MOVE {position_mm:.3f} {speed_mm_s:.3f}")
        logger.debug("motor response: %s", response)
        self._position_mm = position_mm

    def home(self) -> None:
        logger.debug("homing motor")
        self._backend.send("HOME")
        self._position_mm = 0.0

    def stop(self) -> None:
        logger.debug("emergency stop")
        self._backend.send("STOP")

    @property
    def position_mm(self) -> float:
        return self._position_mm

    def close(self) -> None:
        self._backend.close()

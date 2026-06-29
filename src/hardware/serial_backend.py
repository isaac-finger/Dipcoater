"""Serial port backend for MotorController."""

from __future__ import annotations

import logging

import serial

logger = logging.getLogger(__name__)


class SerialBackend:
    """Wraps pyserial for use as a MotorBackend."""

    def __init__(self, port: str, baud_rate: int, timeout_s: float = 2.0) -> None:
        logger.debug("opening serial port %s @ %d baud", port, baud_rate)
        self._serial = serial.Serial(port, baud_rate, timeout=timeout_s)

    def send(self, command: str) -> str:
        line = (command.strip() + "\n").encode()
        self._serial.write(line)
        logger.debug("TX: %s", command.strip())
        response = self._serial.readline().decode(errors="replace").strip()
        logger.debug("RX: %s", response)
        return response

    def close(self) -> None:
        if self._serial.is_open:
            self._serial.close()
            logger.debug("serial port closed")

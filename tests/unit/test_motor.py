"""Unit tests for MotorController using a mock backend."""

from unittest.mock import MagicMock

import pytest

from src.hardware.motor import MotorController


@pytest.fixture
def motor():
    backend = MagicMock()
    backend.send.return_value = "OK"
    return MotorController(backend, {"max_speed_mm_s": 50.0})


def test_move_to_sends_command(motor):
    motor.move_to(100.0, 10.0)
    motor._backend.send.assert_called_once_with("MOVE 100.000 10.000")


def test_move_to_clamps_speed(motor):
    motor.move_to(100.0, 999.0)
    call_arg = motor._backend.send.call_args[0][0]
    assert "50.000" in call_arg


def test_home_resets_position(motor):
    motor.move_to(50.0, 5.0)
    motor.home()
    assert motor.position_mm == 0.0


def test_stop_calls_backend(motor):
    motor.stop()
    motor._backend.send.assert_called_with("STOP")


def test_position_tracks_last_move(motor):
    motor.move_to(75.5, 5.0)
    assert motor.position_mm == 75.5

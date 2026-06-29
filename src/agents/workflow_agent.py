"""AI workflow agent — uses Claude to suggest, evaluate, and optimise recipes.

The agent receives a natural-language goal from the researcher and returns a
structured recipe or analysis, keeping full conversation history so context
accumulates across multiple turns.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

import anthropic

from src.models.recipe import Recipe

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """\
You are an AI assistant embedded in a dip-coating control system used in
materials science research. You help researchers:
1. Design dip-coating recipes (sequences of dip / hold / withdraw steps).
2. Analyse past run data to identify trends and anomalies.
3. Suggest parameter adjustments to optimise film thickness and uniformity.

When you output a recipe, emit it as a JSON code block with this schema:
{
  "name": "<string>",
  "description": "<string>",
  "cycles": <int>,
  "steps": [
    {"type": "dip",      "speed_mm_s": <float>, "depth_mm": <float>},
    {"type": "hold",     "duration_s": <float>},
    {"type": "withdraw", "speed_mm_s": <float>}
  ]
}
Be concise, scientific, and precise with units.
"""


class WorkflowAgent:
    """Stateful conversational agent backed by Claude."""

    def __init__(self, cfg: dict[str, Any], history_dir: str | Path = "logs/ai_history") -> None:
        ai_cfg = cfg.get("ai_workflow", {})
        self._client = anthropic.Anthropic()
        self._model: str = ai_cfg.get("model", "claude-sonnet-4-6")
        self._max_tokens: int = ai_cfg.get("max_tokens", 4096)
        self._temperature: float = ai_cfg.get("temperature", 0.2)
        self._history: list[dict[str, str]] = []
        self._history_dir = Path(history_dir)
        self._history_dir.mkdir(parents=True, exist_ok=True)

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def chat(self, user_message: str) -> str:
        """Send a message and return the assistant's reply."""
        self._history.append({"role": "user", "content": user_message})
        logger.debug("AI user turn: %s", user_message[:120])

        response = self._client.messages.create(
            model=self._model,
            max_tokens=self._max_tokens,
            temperature=self._temperature,
            system=SYSTEM_PROMPT,
            messages=self._history,
        )

        reply = response.content[0].text
        self._history.append({"role": "assistant", "content": reply})
        logger.debug("AI assistant reply: %s", reply[:120])
        self._persist_history()
        return reply

    def extract_recipe(self, reply: str) -> Recipe | None:
        """Parse a JSON recipe block from an assistant reply, if present."""
        import re
        match = re.search(r"```json\s*(\{.*?\})\s*```", reply, re.DOTALL)
        if not match:
            return None
        try:
            data = json.loads(match.group(1))
            return Recipe.model_validate(data)
        except Exception as exc:
            logger.warning("could not parse recipe from reply: %s", exc)
            return None

    def reset(self) -> None:
        """Clear conversation history."""
        self._history = []

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _persist_history(self) -> None:
        from datetime import datetime, timezone
        ts = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S")
        out = self._history_dir / f"session_{ts}.json"
        out.write_text(json.dumps(self._history, indent=2))

"""Dipcoater — AI material science workflow entry point."""

from __future__ import annotations

import argparse
import sys

from src import config, logger
from src.agents.workflow_agent import WorkflowAgent
from src.data.run_store import RunStore


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Dipcoater AI material science workflow")
    parser.add_argument("--config", default=None, help="Path to config YAML override")
    sub = parser.add_subparsers(dest="command")
    sub.add_parser("chat", help="Start interactive AI workflow session")
    sub.add_parser("runs", help="List all recorded runs")
    return parser.parse_args(argv)


def cmd_chat(cfg: dict, log) -> None:
    agent = WorkflowAgent(cfg)
    log.info("AI workflow agent ready. Type 'exit' to quit.")
    print("Dipcoater AI Workflow — type your request or 'exit' to quit.\n")
    while True:
        try:
            user_input = input("You: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if user_input.lower() in ("exit", "quit"):
            break
        if not user_input:
            continue
        reply = agent.chat(user_input)
        print(f"\nAssistant: {reply}\n")


def cmd_runs(log) -> None:
    store = RunStore()
    runs = store.load_all()
    if not runs:
        print("No runs recorded yet.")
        return
    for run in runs:
        status_str = run.status.value.upper()
        print(f"[{run.started_at.strftime('%Y-%m-%d %H:%M')}] {run.recipe_name} — {status_str} (id: {run.id[:8]})")


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    cfg = config.load(args.config)
    log = logger.setup(cfg)

    if args.command == "chat":
        cmd_chat(cfg, log)
    elif args.command == "runs":
        cmd_runs(log)
    else:
        print("No command given. Use --help for options.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

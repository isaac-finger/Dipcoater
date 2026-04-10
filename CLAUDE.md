# CLAUDE.md — Dipcoater

This file provides context and conventions for AI assistants (Claude Code and others) working in this repository. Keep it up to date as the project evolves.

---

## Project Overview

**Dipcoater** is the software system for controlling, monitoring, and logging a dip-coating apparatus used in materials science / thin-film research workflows.

> **Note:** This repository is in its initial state. Update this section once the core architecture is established.

Typical responsibilities of the system include:
- Motor/actuator control for withdrawal speed and dip depth
- Recipe management (sequences of dip, hold, and withdraw steps)
- Real-time status display and logging
- Data export for process records

---

## Repository Structure

```
Dipcoater/
├── CLAUDE.md           # This file
├── README.md           # User-facing documentation (create when ready)
├── src/                # Application source code
├── tests/              # Automated test suite
├── config/             # Default configuration files
├── scripts/            # Utility / setup scripts
└── docs/               # Extended documentation
```

> Update this tree as directories and files are added.

---

## Tech Stack

> Fill this section in once the stack is decided. Common choices for this type of project:

| Layer | Likely Candidates |
|-------|------------------|
| Language | Python 3.10+ |
| Hardware Interface | PySerial, RPi.GPIO, or similar |
| GUI (optional) | PyQt6 / Tkinter / Tauri |
| Config format | YAML / TOML |
| Testing | pytest |
| Linting | ruff, black |

---

## Getting Started

### Prerequisites

> Document OS, Python version, hardware drivers, and other dependencies here.

### Installation

```bash
# Clone the repository
git clone https://github.com/isaac-finger/Dipcoater.git
cd Dipcoater

# Install dependencies (update command when stack is confirmed)
pip install -r requirements.txt   # Python
# or
npm install                        # Node
```

### Running the Application

```bash
# Update with actual entry point once established
python src/main.py
```

### Running Tests

```bash
# Update with actual test command once stack is confirmed
pytest tests/
```

---

## Development Workflow

### Branch Strategy

| Branch pattern | Purpose |
|----------------|---------|
| `main` | Stable, production-ready code |
| `dev` or `develop` | Integration branch for features |
| `feature/<short-description>` | New features |
| `fix/<short-description>` | Bug fixes |
| `claude/<description>` | AI-assistant-generated work |

- Always branch off `main` (or `develop` if that exists) for new work.
- Open a PR to merge; do not push directly to `main`.
- Squash or rebase before merging to keep history clean.

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>(<scope>): <short summary>

[optional body]
```

Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `style`

Examples:
```
feat(motor): add variable withdrawal speed control
fix(serial): handle port disconnection gracefully
docs(config): document YAML schema for recipes
```

### Code Style

> Fill in once the language / linter is confirmed. Suggested defaults:

- **Python**: `ruff` for linting, `black` (line length 88) for formatting.
- Run linting before committing: `ruff check . && black --check .`
- No trailing whitespace; files must end with a newline.

---

## Key Conventions for AI Assistants

### Do

- Read a file before editing it — never guess at existing content.
- Match the established code style (linter config takes precedence over defaults).
- Write tests for any new logic in `tests/` using the existing test framework.
- Keep commits atomic: one logical change per commit.
- Update this `CLAUDE.md` whenever significant architectural decisions are made.
- When adding hardware I/O, mock the interface in tests so the suite runs without physical hardware.

### Do Not

- Push directly to `main` without a pull request.
- Introduce new dependencies without documenting them and updating `requirements.txt` (or equivalent).
- Leave debug `print` / `console.log` statements in committed code.
- Silence exceptions or add broad `except Exception` blocks without good reason.
- Add speculative abstractions — implement what is actually needed.

### Handling Hardware

This project likely interfaces with physical hardware (motors, sensors, serial ports). When writing or modifying hardware-interface code:
- All hardware calls must go through an abstraction layer (e.g., `MotorController`, `SerialBridge`) so tests can inject mocks.
- Never hard-code port names (`/dev/ttyUSB0`, `COM3`); read them from config.
- Log all hardware commands and responses at `DEBUG` level for traceability.

---

## Configuration

> Document the configuration schema here once it is defined. Example placeholder:

```yaml
# config/default.yaml
serial:
  port: /dev/ttyUSB0
  baud_rate: 115200

motor:
  max_speed_mm_s: 100
  default_withdrawal_speed_mm_s: 5

logging:
  level: INFO
  file: logs/dipcoater.log
```

Environment-specific overrides should live in `config/local.yaml` (git-ignored).

---

## Testing

> Expand once the test suite is established.

- Unit tests live in `tests/unit/`
- Integration tests (may require hardware mocks) live in `tests/integration/`
- Run the full suite: `pytest tests/`
- Aim for meaningful coverage of business logic; do not write tests that only exercise Python built-ins.

---

## CI / CD

> Document GitHub Actions (or other CI) configuration here once set up. Suggested checks:
> - Lint (`ruff`, `black --check`)
> - Tests (`pytest`)
> - (Optional) Type checking (`mypy`)

---

## Common Tasks

| Task | Command |
|------|---------|
| Run app | `python src/main.py` |
| Run tests | `pytest tests/` |
| Lint | `ruff check .` |
| Format | `black .` |
| Install deps | `pip install -r requirements.txt` |

> Update this table as the project matures.

---

## Glossary

| Term | Meaning |
|------|---------|
| Dipcoater | The full hardware+software system for dip-coating substrates |
| Withdrawal speed | Rate at which the substrate is pulled out of the solution |
| Recipe | A parameterised sequence of dip/hold/withdraw steps |
| Run | A single execution of a recipe |

---

*Last updated: 2026-04-10. Update this file whenever the project structure or conventions change significantly.*

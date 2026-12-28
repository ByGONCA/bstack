# Bstack

Bstack is a public, open-source, multi-platform AI skills ecosystem designed around the open [Agent Skills specification](https://agentskills.io/specification).

Current version: **`0.4.0`** (`active-skills` phase). Includes **40 native skills** across all 6 categories: `skills/core/` (4), `skills/engineering/` (16), `skills/design/` (5), `skills/orchestration/` (10), `skills/security/` (2), and `skills/product/` (3), plus platform adapters, install/sync/validate/doctor/scaffold tooling, and the Obsidian knowledge vault (`brain/`).

## Supported Platforms

Canonical skills live once under `skills/<category>/<skill-name>/SKILL.md`. Platform adapters install and synchronize copies to:

| Platform | User Path | Project Path |
|---|---|---|
| Cursor | `~/.cursor/skills` | `.cursor/skills` |
| Claude Code | `~/.claude/skills` | `.claude/skills` |
| OpenAI Codex | `~/.codex/skills` | `.agents/skills` (also `.codex/skills`) |
| Google Antigravity | `~/.gemini/config/skills` (local install path; see `docs/COMPATIBILITY.md`) | `.agents/skills` |

## Repository Layout

- `core/` — Shared engineering principles, routing conventions, quality standards, and architecture summary.
- `skills/` — Canonical category directories (`core`, `engineering`, `orchestration`, `design`, `security`, `product`) containing Bstack's 40 native skills.
- `templates/` — Authoring templates for `SKILL.md`, skill READMEs, and evaluations.
- `evaluations/` — Scaffolding for datasets, test cases, baselines, and results.
- `adapters/` — Isolated platform manifests and adapter documentation.
- `scripts/` — Zero-dependency Node.js (`.mjs`) scripts for install, sync, validation, evaluation scaffolding, and automated tests.
- `integrations/` — Registry for external skills (including Poteto/pstack) kept separate from native Bstack skills.
- `config/` — Machine-readable YAML configuration (`bstack.yml`, `categories.yml`, `platforms.yml`).
- `brain/` — Directly openable Obsidian Vault acting as Bstack's architectural memory and knowledge brain.
- `docs/` — Technical repository documentation aligned with the implementation.

## Installing via `npx skills` (GitHub Registry)

Once pushed to the public GitHub repository (`ByGONCA/bstack`), anyone can install Bstack skills with the [Vercel Labs `skills` CLI](https://github.com/vercel-labs/skills):

```powershell
# Interactive list of all discovered skills
npx skills add ByGONCA/bstack

# Install one specific skill
npx skills add ByGONCA/bstack --skill <skill-name>
```

*(Note: `skills/` currently contains **40 native skills** across all 6 categories: 4 in `core/`, 16 in `engineering/`, 5 in `design/`, 10 in `orchestration/`, 2 in `security/`, and 3 in `product/`. `templates/SKILL-TEMPLATE.md` is a template, not an installable skill.)*

## Quick Commands (Windows PowerShell / macOS / Linux)

Requires Node.js >= 22 (for `node --test` quoted glob support; verified on Node.js 24.21.0). Zero external packages required.

```powershell
# Validate repository structure, config, templates, skills, context budget, and Obsidian links
node scripts/validate/validate.mjs

# Install globally with --explicit-only (keeps startup tiny via /bstack-mode + allowlist)
node scripts/install/install.mjs --platform all --explicit-only

# Dry-run install to Cursor (no files written)
node scripts/install/install.mjs --platform cursor --dry-run

# Sync previously installed skills (preserves symlink/copy mode & explicitOnly; add --add-new for new skills)
node scripts/sync/sync.mjs --platform cursor --dry-run

# Check cross-host drift and token budgets
node scripts/doctor/doctor.mjs

# Run deterministic routing & baseline evaluation
node scripts/evaluate/evaluate.mjs

# Inspect local opt-in telemetry report (disabled by default)
node scripts/telemetry/telemetry.mjs report

# Run automated tests
node --test "scripts/tests/*.test.mjs"
```

Start sessions with `/bstack-mode` to lazily load only the skill needed for the active step.

## Opening the Obsidian Brain

Open Obsidian, choose **Open folder as vault**, and select the `brain/` directory inside this repository. Start at `brain/Home.md`.

## Status

See `CHANGELOG.md` and `brain/09 - Roadmap/Roadmap.md` for what is implemented versus planned.

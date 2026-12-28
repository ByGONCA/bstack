# Changelog

All notable changes to Bstack are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2026-12-28

### Added
- **10 new global skills** bringing Bstack to **22 native skills** (`core` 2, `engineering` 7, `design` 4, `orchestration` 9):
  - `core/`: `bstack-mode` (`/bstack-mode` thin lazy-loading router), `dictation-intent` (conditional voice-dictation/Wispr Flow decoder)
  - `engineering/`: `backend-verify` (`/backend-verify` 6-dimension proof matrix)
  - `orchestration/`: `subagent-designer`, `workflow-architect`, `context-handoff`, `model-routing`, `cold-review` (`/cold-review`), `worktree-merge-curator` (`/merge-worktrees`), `ship-guard` (`/ship-guard` `quick`/`full`)
- Planned evaluation suites for all 10 new skills under `evaluations/test-cases/`.
- Context budget & local reference checks in `scripts/validate/validate.mjs` (`alwaysLoadedEstTokens` ceiling, `>400` char description warning, `>300`/`>500` line limits, `references/`/`scripts/` existence check).
- Opt-in `--explicit-only` flag in `scripts/install/install.mjs` injecting `disable-model-invocation: true` **only** in installed copies for supporting adapters (`claude-code`, `cursor`), keeping canonical `SKILL.md` files provider-agnostic and `bstack-mode`/`dictation-intent` auto-invocable.
- Deterministic Skill Registry generator `scripts/sync/gen-registry.mjs` (with `--check` drift gate in CI).
- GitHub Actions workflow `.github/workflows/ci.yml` running validator, registry check, and `node:test`.
- `--summary` and `--limit <n>` output capping flags in `audit-vault.mjs` and `graph-report.mjs`.

### Fixed
- **A1:** `scripts/install/install.mjs` now rejects symlinks on `destRoot` and **every** intermediate directory segment down to `destFile` in copy mode.
- **A2:** `scripts/install/install.mjs` safely removes orphaned files and orphaned skills during `--sync` only when destination hashes still match baseline (preserving locally edited files as conflicts).
- **A3:** `scripts/validate/validate.mjs` enforces the `alwaysLoadedEstTokens` ceiling, counts `description` even when `name` is missing, ignores fenced code blocks when checking local refs, and fixes trailing-newline line counts.
- **A4:** `scripts/lib/yaml-lite.mjs` rejects trailing unconsumed YAML lines, unsupported flow collections/anchors/aliases/tags, and unsupported block scalar indicators.
- Tightened `description` across all 22 skills to `<=400` chars (`alwaysLoaded~=1819tok`, 0 validator warnings).
- Fixed stale skill counts in `README.md`, `skills/README.md`, `brain/Home.md`, and `obsidian-orchestrator/SKILL.md`.

## [0.4.0] - 2026-12-27

### Improved
- **Phase A (Trigger precision & lean activation):** Added negative trigger boundaries (`Do NOT use for...`) to YAML `description` across all 7 Obsidian skills and trimmed `obsidian-vault-architect/SKILL.md` from 10,514 to 4,768 chars (-54.7%) without dropping rules or references.
- **Phase B (Deterministic scripts):** Added self-contained zero-dependency scripts `skills/engineering/obsidian-vault-auditor/scripts/audit-vault.mjs` and `skills/engineering/obsidian-graph-engine/scripts/graph-report.mjs`, wired both `SKILL.md` files to run them, and added regression tests in `scripts/tests/obsidian-scripts.test.mjs`.
- **Phase C (Obsidian power upgrade):** Added native `.base` recipe (`obsidian-design-system`), `.canvas` JSON + safe `.obsidian/graph.json` color-group recipe (`obsidian-graph-engine`), immutable `raw/` vs synthesized note rule (`obsidian-vault-architect` & `obsidian-knowledge-extractor`), and optional MCP bridge note (`obsidian-context-engineering` & `obsidian-vault-auditor`).

## [0.3.0] - 2026-12-27

### Added
- Completed the 7-skill **Obsidian Knowledge Engineering** family by adding the 6 remaining skills in dependency order:
  - `skills/engineering/obsidian-knowledge-extractor/` (+ `references/extraction-rules.md`)
  - `skills/engineering/obsidian-context-engineering/` (+ `references/retrieval-recipes.md`)
  - `skills/engineering/obsidian-graph-engine/` (+ `references/graph-schema.md`)
  - `skills/design/obsidian-design-system/` (+ `references/document-patterns.md`)
  - `skills/engineering/obsidian-vault-auditor/` (+ `references/audit-checklist.md`)
  - `skills/orchestration/obsidian-orchestrator/`
- Added 6 planned evaluation suites (`KE-01..08`, `CE-01..08`, `GE-01..08`, `DS-01..08`, `VAU-01..08`, `OR-01..08`) under `evaluations/test-cases/`.
- Updated `config/bstack.yml`, `config/categories.yml`, `brain/03 - Skill System/Skill Registry.md`, `brain/04 - Categories/{Engineering,Design,Orchestration}.md`, `brain/Home.md`, `README.md`, `scripts/evaluate/evaluate.mjs`, and `scripts/tests/validate.test.mjs`.

## [0.2.0] - 2026-12-27

### Added
- First native Bstack skill: `skills/engineering/obsidian-vault-architect/` (`SKILL.md`, `README.md`, `references/vault-blueprints.md`, `references/context-and-graph-architecture.md`, `references/obsidian-design-and-safety.md`).
- 12 planned behavioral evaluation fixtures (`VA-01` through `VA-12`) under `evaluations/test-cases/engineering-obsidian-vault-architect-va-01.md` .. `va-12.md`.
- Updated `config/categories.yml`, `config/bstack.yml`, `brain/03 - Skill System/Skill Registry.md`, `brain/04 - Categories/Engineering.md`, `brain/Home.md`, `README.md`, `scripts/evaluate/evaluate.mjs`, and `scripts/tests/validate.test.mjs`.

## [0.1.1] - 2026-12-27

### Changed
- Standardized official project identity to **Bstack** (replaced all prior naming variations across docs, config, scripts, templates, and Obsidian Vault).
- Renamed `config/bapstack.yml` to `config/bstack.yml` and `.bapstack-manifest.json` to `.bstack-manifest.json` (with backwards-compatible read fallback in `scripts/lib/config.mjs` and `scripts/install/install.mjs`).
- Updated repository and Obsidian Vault identity for public open-source distribution (`https://github.com/ByGONCA/bstack`) and documented `npx skills add ByGONCA/bstack` compatibility in `README.md` and `docs/INSTALLATION.md`.
- Updated Obsidian Vault title to **Bstack Brain — AI Skills Knowledge Base**.
- Added real local environment verification findings (installed binary versions, Codex `.system` protection, and Antigravity live skill catalog discovery from `~/.gemini/config/skills/` and `~/.agents/skills/`).

### Fixed
- `scripts/lib/yaml-lite.mjs`: added duplicate key detection, tab-indentation rejection, multiline block scalar support (`|`, `|-`, `>`, `>-`), escaped double-quoted string unescaping, and unterminated quote detection.
- `scripts/lib/frontmatter.mjs`: enforced string values inside `metadata` and string type for `license`.

## [0.1.0] - 2026-12-27

### Added
- Complete foundation repository layout (`core/`, `skills/`, `templates/`, `evaluations/`, `adapters/`, `scripts/`, `integrations/`, `config/`, `brain/`, `docs/`).
- Core documentation: `PRINCIPLES.md`, `ROUTING.md`, `QUALITY-STANDARDS.md`, `ARCHITECTURE.md`.
- Six official category directories (`core`, `engineering`, `orchestration`, `design`, `security`, `product`) with boundary READMEs and zero functional domain-specific skills.
- Agent Skills-compliant templates (`SKILL-TEMPLATE.md`, `SKILL-README-TEMPLATE.md`, `EVALUATION-TEMPLATE.md`).
- Machine-readable config (`bstack.yml`, `categories.yml`, `platforms.yml`) and external skills registry (`integrations/external-skills.yml`) cataloging observed Poteto/pstack installations without modifying them.
- Platform adapter manifests and docs for Cursor, Claude Code, OpenAI Codex, and Google Antigravity.
- Zero-dependency Node.js (`.mjs`) scripts:
  - `scripts/install/install.mjs` (copy-first with optional symlink mode, dry-run, OS/platform detection, conflict detection, report output, destination overrides).
  - `scripts/sync/sync.mjs` (safe update of previously installed copies without overwriting locally modified files).
  - `scripts/validate/validate.mjs` (structure, config, frontmatter, naming, duplicates, Obsidian wikilinks, and doc reference validation).
  - `scripts/evaluate/evaluate.mjs` (evaluation scaffolding only).
- Automated tests using `node:test` (`scripts/tests/install.test.mjs`, `scripts/tests/validate.test.mjs`).
- Directly openable Obsidian Vault under `brain/` with `Home.md`, Mermaid architecture diagrams, category pages, ADRs (ADR-0001 through ADR-0006), Skill Registry, and Roadmap.
- `.gitignore` covering secrets, OS files, editor state, runtime caches, and volatile Obsidian workspace state.

### Notes
- Foundation-only release. No functional domain-specific skills are included.
- Full evaluation engine and autonomous orchestration remain planned for future phases.

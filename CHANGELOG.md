# Changelog

All notable changes to Bstack are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] - 2026-12-28

### Added
- **`engineering/agent-cli-harness` (`/cli-harness`)** — 39th native Bstack skill: non-interactive agent-operable CLIs (`run`/`inspect`/`verify`, `--json`, `--summary`, `--dry-run`, isolated `--out`) + real artifact invariant checklists (video/audio/frames/captions, PDFs, exports) and golden-sample dogfood loop.
- **DX Scripts + Slash Commands + 8 New Skills (38 native skills total, `bstack-mode` `v2.0.0`)**:
  - **Phase 1 (DX):** added `scripts/doctor/doctor.mjs` (`--fix-explicit-only`, `--json`, cross-host drift & token checks) and `scripts/scaffold/new-skill.mjs` (+ `scripts/tests/doctor-scaffold.test.mjs`).
  - **Phase 2 (Slash commands, 0 new tokens):** added `/handoff`, `/debug`, `/migrate`, `/ui`, `/research`, `/repo-audit`, `/ideas`, `/mistakes`, and `/parallel` to existing skills and `bstack-mode`.
  - **Phase 3 (Quick Wins):** `design/a11y-audit` (`/a11y`), `engineering/test-guard` (`/test-guard`), `security/deps-and-permissions-guard` (`/deps-guard`, `scripts/scan-deps.mjs` + `scripts/tests/scan-deps.test.mjs`).
  - **Phase 4 (Big Bets & Wildcards):** `engineering/api-contract-architect`, `engineering/release-and-ci-guard` (`/release`), `engineering/perf-budget-auditor` (`/perf`), `product/feedback-to-roadmap`, `core/skill-doctor` (`/skill-eval`).
  - **`bstack-mode v2.0.0`** lazily routes to **all 38 skills** and slash commands while keeping `--explicit-only` startup tiny (`~241 tok`).
- **10 new global skills** bringing Bstack to **22 native skills** (`core` 2, `engineering` 7, `design` 4, `orchestration` 9):
  - `core/`: `bstack-mode` (`/bstack-mode` thin lazy-loading router), `dictation-intent` (conditional voice-dictation/Wispr Flow decoder)
  - `engineering/`: `backend-verify` (`/backend-verify` 6-dimension proof matrix)
  - `orchestration/`: `subagent-designer`, `workflow-architect`, `context-handoff`, `model-routing`, `cold-review` (`/cold-review`), `worktree-merge-curator` (`/merge-worktrees`), `ship-guard` (`/ship-guard` `quick`/`full`)
- *(Also recorded for completeness: the **5 UI Design Pipeline skills** added prior to this batch — `engineering/responsive-layout-architect`, `design/ui-anti-slop`, `design/ui-alignment-ruler`, `design/ui-motion-craft`, and `orchestration/ui-design-orchestrator` — bringing the total from 7 Obsidian skills to 12, then +10 = **22 native skills**.)*
- **4 new domain skills** bringing Bstack to **26 native skills** across all 6 categories (zero empty categories left):
  - `security/security-audit` (`/security-audit` — deterministic `scan-security.mjs` secret/sink scanner + OWASP/auth/RLS/SSRF/upload review, wired into `/ship-guard` and `/bstack-mode`, with regression tests in `scripts/tests/security-scanner.test.mjs`)
  - `product/spec-architect` (`/spec` — lean, verifiable feature specs with non-goals, acceptance criteria, edge-case matrix, and vertical slices)
  - `engineering/db-migration-guard` (zero-downtime SQL/ORM migration safety, expand-contract phasing, lock/index/RLS checks)
  - `engineering/debug-root-cause` (hypothesis-driven root-cause debugging & performance profiling with before/after proof)
- Declarative `explicit_only_allowlist` in `config/bstack.yml` (`bstack-mode`, `dictation-intent`, `deep-research`, `codebase-research`, `idea-forge`) wired into `scripts/install/install.mjs --explicit-only` and validated/measured (`explicitOnly~=<n>tok`) in `scripts/validate/validate.mjs`.
- **3 new Research & Ideation skills** bringing Bstack to **29 native skills** across all 6 categories:
  - `engineering/codebase-research` (deep repo exploration, hidden bug-hunting, drift detection, and opportunity mapping with 4 parallel read-only subagent lenses)
  - `core/deep-research` (primary-source web/docs/ecosystem research with version/date tracking, mandatory counter-evidence, confidence labels, and parallel option comparison)
  - `product/idea-forge` (5-lens divergent-then-convergent ideation with anti-slop kill filter and `Quick Win`/`Big Bet`/`Wildcard` portfolio)
- **Bespoke Native-First Components rule (`ui-anti-slop` `v1.2.0`, `responsive-layout-architect` `v1.2.0`)**: prefer crafting custom project-owned components using semantic HTML and modern CSS (`<dialog>`, `<details>`, `popover`, container queries, `:has()`, `:focus-visible`) over generic pre-built JS UI widgets or JS layout/resize hacks; reach for JS only when genuine client state or accessibility edge cases require it.
- **Obsidian `Mistakes & Anti-Patterns.md` ledger (`obsidian-knowledge-extractor` `v1.2.0`, `obsidian-context-engineering` `v1.2.0`, `obsidian-setup` `v1.2.0`)**: single dedicated per-project ledger with executable `Don't / Do / Why / Check` schema, `15–20` active entry cap, and Strike-2 promotion to lint/test; checked automatically during Pre-Action Recall and optionally seeded by `/obsidian-setup`.
- **Anti-jank motion & bidirectional windowing (`ui-motion-craft` `v1.2.0`, `motion-tokens-and-recipes.md`, `layout-state-matrix.md` §3.1)**: added bidirectional virtualization/windowing rules (unmount above & below with `overscan` + cached height spacer so scrolling up never jumps), critical-judgment animation check for mid/low-end hardware, ban on animating `blur`/`backdrop-filter`/heavy shadows, scoped `will-change`, passive scroll/no layout thrash, and pausing off-screen loops.
- **Progressive loading & hardware optimization (`responsive-layout-architect` `v1.3.0`, `layout-state-matrix.md` §3–§3.1, `ui-anti-slop`)**: added loading strategy matrix (`content-visibility: auto` + `contain-intrinsic-size`, pagination, capped infinite scroll, virtualization, lazy-mount/code-split for modals/tabs/heavy static sections), video/media `preload="none"` + thumbnail-first grids, GPU/blur restraint, and listener/timer/`objectURL` leak cleanup.
- **One Fact, One Place rule (`ui-anti-slop` `v1.3.0`, `slop-catalog.md`, `ui-design-orchestrator`)**: forbid repeating the same datum (timestamp, duration, score, status, ratio, count) multiple times within one card, modal, or visible viewport region.
- **Reference-inspiration guard (`ui-design-orchestrator` `v1.2.0`)**: strengthened Screenshot / URL study mode to separate structural patterns from brand identity, emit a quick `Adopt | Adapt to our tokens | Reject` table before coding, and implement in bespoke HTML/CSS-first components.
- **Zero-scan Obsidian context engineering** (`skills/engineering/obsidian-context-engineering/scripts/build-context-index.mjs` + tests in `scripts/tests/obsidian-scripts.test.mjs`): deterministic ranked `--query` / `--markdown` / `--limit` indexer (excludes `Archive/` by default), plus YAML `summary:` (`<=140` chars) and **Inverted-Pyramid Top-Load** (rules/TL;DR in lines 1–30) across `obsidian-context-engineering`, `obsidian-vault-architect`, `obsidian-design-system`, and `obsidian-knowledge-extractor`.
- **Compact 1-line Micro-Trace convention across 30/30 skills** (`core/PRINCIPLES.md` Principle 11, `bstack-mode`, `SKILL-TEMPLATE.md`, and all 30 native `SKILL.md` files): standardized ultra-short (~8–18 token) observable status lines (`Obsidian: ...`, `UI pipeline: ...`, `Subagent: ...`, `Research/Backend/Debug/Security/Migration/Ship guard: ...`) so users clearly see Bstack working without token bloat.
- **Obsidian proactive memory loop v1.1.0 upgrade** (`obsidian-knowledge-extractor`, `obsidian-context-engineering`, `obsidian-orchestrator`, `obsidian-vault-architect`, `obsidian-setup`, `bstack-mode`): added proactive mid-chat capture of standing user rules/preferences/corrections with superseding hygiene, mandatory fast Pre-Action Recall Gate (`<=3` reads from L0 `<=200` lines + Context Capsules), Session Closeout micro-check, and an optional 4-line Project Memory Hook in `/obsidian-setup` for `AGENTS.md`.
- **Subagent & orchestration v1.1.0 upgrade** (`model-routing`, `subagent-designer`, `workflow-architect`, `context-handoff`, `cold-review`): added Subagent ROI gate & real `standard` vs `light` economics, 3 worker archetype brief templates, deterministic `skills/orchestration/subagent-designer/scripts/lint-brief.mjs` linter (+ `scripts/tests/subagent-brief-lint.test.mjs`), 2–4 worker fan-out cap & partial-failure recovery, multi-worker conflict reconciliation, diff-size lens sizing, and false-positive killer bar.
- **`orchestration/obsidian-setup`** (`/obsidian-setup` interactive, zero-destruction setup wizard for creating or safely upgrading AI Obsidian vaults after read-only inspection, targeted questions, dry-run preview, and `audit-vault.mjs` verification), bringing Bstack to **30 native skills**.
- Enabled `--explicit-only` (`disable-model-invocation`) support in `adapters/antigravity/adapter.json` and tightened allowlisted skill descriptions so `--explicit-only` startup footprint drops to `~225 tok` (or `~80 tok` with hub + dictation only).
- Planned evaluation suites for all 30 native skills under `evaluations/test-cases/`.
- Context budget & local reference checks in `scripts/validate/validate.mjs` (`alwaysLoadedEstTokens` ceiling, `>400` char description warning, `>300`/`>500` line limits, `references/`/`scripts/` existence check, `platforms.yml` ↔ `adapter.json` parity check).
- Opt-in `--explicit-only` flag in `scripts/install/install.mjs` injecting `disable-model-invocation: true` **only** in installed copies for supporting adapters (`claude-code`, `cursor`), keeping canonical `SKILL.md` files provider-agnostic and `bstack-mode`/`dictation-intent` auto-invocable.
- Deterministic registry & category index generator `scripts/sync/gen-registry.mjs` (with `--check` drift gate in CI).
- GitHub Actions workflow `.github/workflows/ci.yml` running validator, registry check, and `node:test` on both `ubuntu-latest` and `windows-latest`.
- `--summary` and `--limit <n>` output capping flags in `audit-vault.mjs` and `graph-report.mjs`.
- `ADR-0007 Active-Skills Governance and Context Budget` (superseding `ADR-0006 Foundation-Only Scope`).

### Fixed
- **Audit Phase 1 & 2 fixes (scanners, brief linter, install/sync, `ship-guard`, `bstack-mode` token diet):**
  - `security-audit/scripts/scan-security.mjs`: detect multiline SQL template interpolation, SQL string concatenation, Python SQL f-strings, and Google `AIza` keys; stop double-counting `sk-ant-` as OpenAI; ignore gitignored `.env` files; support `bstack-security-ignore` marker; clarify in `SKILL.md` that 0 scanner hits does not prove security.
  - `deps-and-permissions-guard/scripts/scan-deps.mjs`: flag `https://`/`http://` URLs, unpinned `git://`/`git+`/`github:`/`gitlab:`/`bitbucket:`, and unpinned `owner/repo` shorthand as `P0`.
  - `subagent-designer/scripts/lint-brief.mjs`: require real markdown headings with non-empty content, reject negated scope (`not read-only`), flag unguarded destructive actions (`delete prod`, `drop database`, `rm -rf`, `force-push`) as `P0`, and mark output `structuralLintOnly: true`.
  - `scripts/install/install.mjs` & `scripts/sync/sync.mjs`: preserve `manifest.mode` (`symlink` vs `copy`) on default `sync`, preserve `explicitOnly` on non-sync reinstall (with `--no-explicit-only` opt-out), and report newly available canonical skills during `sync` (with `--add-new` opt-in).
  - `orchestration/ship-guard/SKILL.md`: wire `db-migration-guard`, `deps-and-permissions-guard`, and `test-guard` into Step 3 and forbid `quick` mode when touching auth/RLS/crypto, migrations, payments, or dependencies.
  - `core/bstack-mode/SKILL.md` (`v2.1.0`): shrunk from `~1912 tok` (`7648 ch`) to `~927 tok` (`3707 ch`, -51.5%), removing the `npx skills check` rule and compacting the routing map; fixed `skill-doctor` cross-workspace repo path; updated `README.md`, `AGENTS.md`, and `config/bstack.yml`.
- **A1:** `scripts/install/install.mjs` now rejects symlinks on `destRoot` and **every** intermediate directory segment down to `destFile` in copy mode.
- **A2:** `scripts/install/install.mjs` safely removes orphaned files and orphaned skills during `--sync` only when destination hashes still match baseline (preserving locally edited files as conflicts).
- **A3:** `scripts/validate/validate.mjs` enforces the `alwaysLoadedEstTokens` ceiling, counts `description` even when `name` is missing, ignores fenced code blocks when checking local refs, and fixes trailing-newline line counts.
- **A4:** `scripts/lib/yaml-lite.mjs` rejects trailing unconsumed YAML lines, unsupported flow collections/anchors/aliases/tags, and unsupported block scalar indicators.
- Tightened `description` across all 22 skills to `<=400` chars (0 validator warnings, well below the `2200` tok warn / `2800` tok error ceiling).
- Fixed P0/P1 bugs across `audit-vault.mjs` (non-`.md` embeds/canvas/subpath links, modern API secret formats, canvas node validation, `missingNavPaths` exit code), `graph-report.mjs` (empty relation lists, `--limit` capping on typed/reverse maps, `reverseRelations`), `ruler-overlay.js` (direct text node alignment + safe selector handling), `install.mjs` (empty subdir cleanup on orphan removal, moved-skill safety on `--category` sync), and `yaml-lite.mjs` (strict quote parsing & multi-blank folded scalars).
- Fixed stale skill counts, phase labels, and workflow commands across `README.md`, `AGENTS.md`, `docs/`, `core/`, `adapters/`, `evaluations/`, and `brain/`.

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

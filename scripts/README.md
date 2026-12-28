# Bstack Scripts

Zero-dependency Node.js ES modules (`.mjs`) tested with `node:test`. Requires Node.js >= 20.

- `lib/` — Shared helpers (`fs-utils.mjs`, `yaml-lite.mjs`, `frontmatter.mjs`, `config.mjs`).
- `install/install.mjs` — Safe copy-first (optional symlink) installer with dry-run, `--explicit-only`, OS/platform detection, conflict detection, and report output.
- `sync/sync.mjs` — Safe updater for previously installed skills (never overwrites locally modified files; safely prunes unmodified orphans).
- `sync/gen-registry.mjs` — Deterministic generator for `brain/03 - Skill System/Skill Registry.md` and `brain/04 - Categories/Categories Index.md` (with `--check` CI gate).
- `doctor/doctor.mjs` — Cross-platform health check (installed counts, drift, `explicitOnly` token estimate, `--fix-explicit-only`).
- `scaffold/new-skill.mjs` — Deterministic scaffolder creating `SKILL.md`, `README.md`, and planned eval suite.
- `validate/validate.mjs` — Validates repository structure, YAML config, adapter manifests, templates, skills, context budgets, local/cross-skill refs, positive-trigger overlaps, dependency cycles, and Obsidian wikilinks.
- `evaluate/evaluate.mjs` — Deterministic Phase 6 evaluation runner (routing dataset accuracy, governance/budget metrics, and baseline regression diffing).
- `telemetry/telemetry.mjs` — Local opt-in telemetry recorder and aggregator (`record`, `report`, `clear`; disabled by default, zero network calls).
- `tests/` — Automated `node:test` suites (`install.test.mjs`, `validate.test.mjs`, `evaluate.test.mjs`, `telemetry.test.mjs`, `yaml-frontmatter.test.mjs`, `obsidian-scripts.test.mjs`, `doctor-scaffold.test.mjs`, `scan-deps.test.mjs`, `security-scanner.test.mjs`, `subagent-brief-lint.test.mjs`, `validate-harness.test.mjs`).

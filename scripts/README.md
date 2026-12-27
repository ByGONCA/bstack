# Bstack Scripts

Zero-dependency Node.js ES modules (`.mjs`) tested with `node:test`. Requires Node.js >= 20.

- `lib/` — Shared helpers (`fs-utils.mjs`, `yaml-lite.mjs`, `frontmatter.mjs`, `config.mjs`).
- `install/install.mjs` — Safe copy-first (optional symlink) installer with dry-run, OS/platform detection, conflict detection, and report output.
- `sync/sync.mjs` — Safe updater for previously installed skills (never overwrites locally modified files).
- `validate/validate.mjs` — Validates repository structure, YAML config, adapter manifests, templates, skills, Obsidian wikilinks, and doc references.
- `evaluate/evaluate.mjs` — Evaluation scaffolding status reporter (no automated eval runner yet).
- `tests/` — Automated `node:test` suites (`install.test.mjs`, `validate.test.mjs`).

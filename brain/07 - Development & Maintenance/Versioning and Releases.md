---
title: Versioning and Releases
type: maintenance
status: active
---

# Versioning and Releases

Bstack follows [Semantic Versioning](https://semver.org/) and records changes in `CHANGELOG.md` using Keep a Changelog format.

## Current Version

- `0.4.0` — Active-skills release (`30` native skills across all 6 categories, context budgets, `--explicit-only`, `gen-registry.mjs`, CI).

## Version Bumps

- **Patch (`0.x.Y`)**: Fixes to scripts, broken links, typos, or minor doc corrections.
- **Minor (`0.X.0`)**: New skills, categories, platform adapters, or non-breaking tooling capabilities.
- **Major (`X.0.0`)**: Breaking changes to canonical layout, config schema, or CLI contracts (target: Phase 7 / Release 1.0 in [[Roadmap]]).

## Release Checklist

1. Run `node scripts/validate/validate.mjs`.
2. Run `node scripts/sync/gen-registry.mjs --check`.
3. Run `node --test "scripts/tests/*.test.mjs"`.
4. Update `version` in `config/bstack.yml` and add a dated section to `CHANGELOG.md`.
5. Confirm no secrets or local workspace files are staged.
6. Push/tag only with explicit owner authorization.

Related: [[Development Workflow]] · [[Roadmap]]

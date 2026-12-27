---
title: Development Workflow
type: maintenance
status: active
---

# Development Workflow

Reference guide: `docs/CONTRIBUTING.md`.

## Working on Bstack

1. Consult [[Home]], [[System Architecture]], and [[ADR Index]] before making architectural changes.
2. Work on a feature branch for non-trivial changes.
3. Make minimal, deliberate edits following [[Core Principles]].
4. Update the matching `docs/` file and `brain/` note when changing config, adapters, or scripts ([[Knowledge Synchronization]]).
5. Run verification:
   ```powershell
   node scripts/validate/validate.mjs
   node --test "scripts/tests/*.test.mjs"
   ```
6. Record notable changes in `CHANGELOG.md`.

## Git Policy

- Git repository is the single versioned source of truth.
- Never run destructive Git commands (`reset --hard`, force-push) without explicit owner approval.
- Never push to GitHub without explicit owner authorization.
- Never commit secrets, `.env` files, or volatile Obsidian workspace state.

Related: [[Vault Maintenance]] · [[Versioning and Releases]] · [[Adding Categories and Adapters]]

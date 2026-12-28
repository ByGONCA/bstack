# Contributing to Bstack

## Rules

1. Respect the source-of-truth hierarchy in `AGENTS.md`: update implementation/config first, then corresponding `docs/` and `brain/` pages.
2. Follow `core/PRINCIPLES.md` and `core/QUALITY-STANDARDS.md`.
3. Do not add external dependencies to `scripts/` without concrete justification.
4. Do not commit secrets, API keys, credentials, or local workspace state.
5. Do not rewrite or redistribute external skills (e.g., Poteto/pstack) inside `skills/`.

## Workflow

1. Create a branch for non-trivial changes.
2. Make minimal, coherent changes.
3. Run verification:
   ```powershell
   node scripts/validate/validate.mjs
   node scripts/sync/gen-registry.mjs --check
   node --test "scripts/tests/*.test.mjs"
   ```
4. Update `CHANGELOG.md` for user-visible changes.
5. Do not push to GitHub unless explicitly authorized by the owner.

## Commit Style

Use concise, imperative commit messages describing *why* the change matters (e.g., `Add cursor adapter manifest for user skills path`).

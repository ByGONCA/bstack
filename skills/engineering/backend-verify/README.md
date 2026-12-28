# backend-verify

Slash-command skill (`/backend-verify`) that exercises changed backend APIs, workers, queries, and persistence logic across 6 real verification dimensions (happy path + persistence, boundaries, error paths, auth/RLS, idempotency, logs) and emits a readable proof matrix (`PROVEN` | `MOCKED` | `UNVERIFIED`).

- **Category**: `engineering`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/engineering-backend-verify-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`).

## Files
- `SKILL.md` — Safety gate, 6 verification dimensions, anti-mock honesty rule, and completion criteria.
- `references/backend-test-matrix.md` — Compact proof matrix template and summary block.

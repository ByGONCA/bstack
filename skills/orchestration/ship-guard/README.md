# ship-guard

Parent end-to-end slash-command quality gate (`/ship-guard`) that composes Bstack's specialist skills (`worktree-merge-curator` → `backend-verify` → `cold-review` → fix loop → honest verdict) without duplicating their internals.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-ship-guard-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Optional `poteto-mode` harmony when `pstack` is installed.

## Modes
- `/ship-guard quick` — real tests/build + 1–2 `/cold-review` lenses + verdict.
- `/ship-guard full` — worktree integration (if needed) + full test/build + `/backend-verify` + multi-lens `/cold-review` + fix loop + verdict.

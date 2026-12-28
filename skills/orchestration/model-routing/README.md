# model-routing

Route tasks and subagent roles to the cheapest model capability tier (`light` | `standard` | `heavy` | `diverse-panel`) that preserves output quality—keeping the main/stronger model on framing, architecture, tricky debugging, and final review while delegating bounded, verifiable work to smaller models.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-model-routing-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Honors `poteto-mode` / `pstack-models.mdc` role lines when installed.

## Files
- `SKILL.md` — Responsibility split, routing procedure, escalation guardrails, and `poteto-mode` harmony.
- `references/routing-rubric.md` — Task-to-tier matrix, 4 quality rules for `light`, and anti-patterns.
- `references/tier-mapping-guide.md` — Provider-agnostic tier definitions and host translation notes.

# subagent-designer

Design reusable provider-agnostic subagent blueprints, craft standalone per-task delegation briefs with isolated write scopes and verification gates, and audit existing subagents or briefs for safety, clarity, and context efficiency.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-subagent-designer-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Optional `poteto-mode` kickoff hook when `pstack` is installed.

## Files
- `SKILL.md` — Core modes (`Generate`, `Brief`, `Audit`), constraints, and optional `poteto-mode` hook.
- `references/subagent-blueprint-template.md` — Reusable subagent blueprint and host translation notes.
- `references/delegation-brief-template.md` — Standalone delegation brief template.
- `references/audit-checklist.md` — Severity-ranked audit rubric (`P0`–`P2`).

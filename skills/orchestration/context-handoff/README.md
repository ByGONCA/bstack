# context-handoff

Compress active work into compact, zero-ambiguity handoff packets between sessions, subagents, or workflow stages—and resume cleanly with targeted drift checks instead of re-reading everything.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-context-handoff-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Complements `poteto-mode` fresh-subagent handoffs optionally when `pstack` is installed.

## Files
- `SKILL.md` — Core modes (`Emit`, `Resume`), constraints, and `poteto-mode` harmony.
- `references/handoff-schemas.md` — Standard stage/worker packet and session pause/pickup delta.
- `references/resume-protocol.md` — Fast staleness/drift validation before resuming.

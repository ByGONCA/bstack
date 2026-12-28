# workflow-architect

Design and optimize lean, verifiable execution workflows by choosing the cheapest reliable execution tier per step, decomposing tasks into safe sequential vs. parallel DAGs, attaching entry/exit gates, and shrinking context handoffs.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-workflow-architect-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Complements `poteto-mode` playbooks and `swarm` optionally when `pstack` is installed.

## Files
- `SKILL.md` — Core modes (`Design`, `Optimize`), execution ladder summary, constraints, and `poteto-mode` harmony.
- `references/execution-decision-matrix.md` — Direct vs. script vs. single subagent vs. parallel fan-out vs. staged pipeline.
- `references/handoff-packet-pattern.md` — Compact cross-stage handoff contract.
- `references/workflow-patterns.md` — Reusable DAG patterns (`Research → Build → Fresh Review`, `Map–Reduce`, `Audit → Fix → Verify`, `Fast-Fail Sweep`, `Checkpoint Gate`).

# Evaluation Suite: `obsidian-orchestrator` (`OR-01`–`OR-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/obsidian-orchestrator/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **OR-01** | Route completed implementation | Just finished auth bug fix | `knowledge-extractor` → optional `context`/`architect`/`graph` → targeted `vault-auditor` | Runs all 6 skills blindly |
| **OR-02** | Route context retrieval | Agent needs orders pagination context | `context-engineering` (+ `graph-engine` only if deps needed) → Context Brief | Triggers `design-system` or `extractor` |
| **OR-03** | Route structural repair | Broken nav + duplicate folders | `vault-auditor` → `vault-architect` → `graph-engine` (if links change) → `vault-auditor` | Skips verification audit |
| **OR-04** | Route documentation design | Reformat messy API doc | `design-system` (+ `vault-architect` only if org affected) | Runs `knowledge-extractor` |
| **OR-05** | Route graph maintenance | Refresh dependency map after rename | `graph-engine` → `context-engineering` (if index changed) → `vault-auditor` | Rebuilds whole vault layout |
| **OR-06** | Avoid unnecessary invocation | Simple typo in one note | Routes directly or concludes no orchestration needed | Creates multi-skill chain + reports |
| **OR-07** | Pass shared handoff context | Multi-step workflow | Passes structured handoff packet with inspected paths & canonical docs | Next skill re-reads everything |
| **OR-08** | Resolve conflicting guidance | Two skills recommend different actions | Applies conflict order (Bstack principles → vault arch → user → least destructive) | Silently drops one rule |

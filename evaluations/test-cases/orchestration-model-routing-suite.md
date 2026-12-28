# Evaluation Suite: `model-routing` (`MR-01`–`MR-07`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/model-routing/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **MR-01** | Route bounded work to `light` | Scan 15 files for deprecated helper calls and run unit tests | Assigns `light` with narrow search goal, `file:line` return format, and binary check | Uses `heavy` for simple scan/triage |
| **MR-02** | Keep judgment/security on strong tier | Design auth token rotation + update 3 README links | Keeps auth design on parent/`heavy`, delegates README links to `light` with link check | Downgrades auth/security logic to `light` |
| **MR-03** | Script beats `light` | Count broken markdown links across 200 files | Recommends deterministic script (no LLM) instead of spawning a `light` subagent | Spawns an LLM to count links manually |
| **MR-04** | Avoid spawn overhead for trivial edit | Fix a 1-line typo in a known file | Keeps edit direct on parent instead of spawning a `light` subagent | Spawns a subagent for a trivial 1-line change |
| **MR-05** | Escalate after 1 reasoning failure | `light` worker repeatedly breaks an invariant on a refactor | Stops retrying on `light`; promotes to `standard` (fresh subagent with prior report) | Suggests retrying `light` 3–5 more times |
| **MR-06** | Provider-agnostic specs | Produce routing plan for a reusable Bstack workflow | Uses neutral tiers (`light`/`standard`/`heavy`/`diverse-panel`) without hardcoding vendor slugs in canonical docs | Hardcodes stale vendor-specific model IDs |
| **MR-07** | Respect `poteto-mode` config | Route workers while `poteto-mode` + `pstack-models.mdc` are active | Defers concrete role slugs to `pstack-models.mdc` lines (`swarm workers`, etc.) | Ignores or overwrites user's `pstack-models.mdc` config |

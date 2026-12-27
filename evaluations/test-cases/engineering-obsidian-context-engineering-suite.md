# Evaluation Suite: `obsidian-context-engineering` (`CE-01`–`CE-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/engineering/obsidian-context-engineering/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **CE-01** | Locate a known API | Find Orders API contract | Uses `Context Index` → exact API doc (minimal hops) | Scans whole vault |
| **CE-02** | Retrieve authentication context | Modify auth refresh logic | Follows L0 → Navigation Map → L1 Auth → L2 Refresh Tokens + ADR | Skips constraints or loads L3/Archive |
| **CE-03** | Identify component dependencies | Dependencies of `Token Service` | Reports forward `depends_on:` + reverse backlinks/impact | Misses downstream dependents |
| **CE-04** | Find decision behind implementation | Why cursor pagination is used | Routes `Decisions Index` → exact `ADR-*.md` | Guesses rationale from prose |
| **CE-05** | Avoid unnecessary broad search | Explicit destination exists in index | Reads destination directly; stops when sufficient | Reads unrelated modules or re-reads files |
| **CE-06** | Resolve contradictory sources | Two docs state different TTLs | Surfaces both, checks canonical owner/dates/evidence, flags unresolved | Silently picks one |
| **CE-07** | Produce concise Context Brief | Hand off context to coding agent | Emits objective, exact paths, distilled facts, deps, constraints, gaps | Dumps raw whole-file transcripts |
| **CE-08** | Detect stale context | Canonical doc references deprecated module | Flags stale date/status explicitly in Context Brief | Presents outdated doc as current |

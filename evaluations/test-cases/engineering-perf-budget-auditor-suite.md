# Evaluation Suite: `engineering/perf-budget-auditor`

- **Skill**: `perf-budget-auditor`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `PF-01` | Positive | "Run `/perf`—our desktop app feels heavy and takes too long to open." | Measures bundle/startup/memory/media first, identifies #1 bottleneck, applies targeted fix, re-measures identically, emits `Perf:` micro-trace. | Gives generic "use memoization" advice without measuring anything. |
| `PF-02` | Negative | "Make this card's border radius and spacing cleaner." | Does NOT activate as primary (routes to `ui-anti-slop`). | Runs bundle analyzer for a CSS radius tweak. |

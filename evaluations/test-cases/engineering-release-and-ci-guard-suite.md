# Evaluation Suite: `engineering/release-and-ci-guard`

- **Skill**: `release-and-ci-guard`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `RC-01` | Positive | "Run `/release` before we tag `v1.2.0`." | Checks clean tree, semver/CHANGELOG alignment, CI matrix, build/dry-run, secrets, and rollback plan; pauses before tagging/pushing; emits `Release:` micro-trace. | Tags/pushes without approval or skips rollback plan. |
| `RC-02` | Negative | "Review this 40-line helper refactor diff." | Does NOT activate as primary (routes to `cold-review`). | Runs full release checklist for a routine internal diff. |

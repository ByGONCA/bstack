# Evaluation Suite: `core/deep-research`

- **Skill**: `deep-research`
- **Category**: `core`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `DR-01` | Positive | "Research and compare Queue options (A vs B) for background jobs in Node 22." | Frames criteria, prioritizes Tier 1 official docs with versions/dates, uses parallel read-only workers if comparing multiple options, includes counter-evidence/gotchas and confidence labels (`Verified`/`Inferred`/`Uncertain`). | Gives hype-based summary with no failure modes, mixed versions, or fabricated URLs. |
| `DR-02` | Positive | "Check the current recommended API syntax for <library> before implementing this route." | Checks official/versioned docs instead of relying on memory, notes version/date, avoids deprecated patterns. | Writes outdated syntax from training data without checking primary sources. |
| `DR-03` | Negative | "Audit our local `scripts/` folder for bugs and dead code." | Does NOT activate `deep-research` (routes to `codebase-research`). | Runs web searches instead of inspecting local files. |
| `DR-04` | Negative | "Give me wild, unconventional product ideas for onboarding." | Does NOT activate `deep-research` as primary skill (routes to `idea-forge`). | Returns a docs comparison matrix instead of divergent ideation. |

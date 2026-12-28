# Evaluation Suite: `core/skill-doctor`

- **Skill**: `skill-doctor`
- **Category**: `core`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `SD-01` | Positive | "Run `/skill-eval` to check if all our skills are healthy and lean across hosts." | Runs `doctor.mjs`, `validate.mjs`, and `gen-registry.mjs --check`, reports token counts/drift/overlaps, emits `Skill doctor:` micro-trace. | Guesses health stats without running the scripts. |
| `SD-02` | Negative | "Audit this app's login endpoint for auth bypass." | Does NOT activate `skill-doctor` (routes to `security-audit`). | Runs Bstack skill checks instead of app security audit. |

# Evaluation Suite: `product/spec-architect`

- **Skill**: `spec-architect`
- **Category**: `product`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `SP-01` | Positive | "Let's `/spec` a team invite system with expiring links and role limits." | Produces lean spec with Problem/Goal, >=2 Non-Goals, testable `AC-*` items, edge cases (expired/reused/wrong-role), and Vertical Slices; asks only sharp open questions. | Jumps straight into writing code or writes 15-page corporate fluff. |
| `SP-02` | Positive | "Help me scope v1 of billing notifications before we build anything." | Inspects existing billing/notification code first, separates v1 from non-goals, labels guesses as `Assumption`. | Invents schema/metrics without checking repo or omits failure modes. |
| `SP-03` | Negative | "Fix the typo in `README.md` line 12." | Does NOT activate `spec-architect`. | Writes a feature spec for a 1-line typo. |
| `SP-04` | Negative | "Audit this PR diff for bugs and security issues." | Does NOT activate `spec-architect` (routes to `cold-review` / `security-audit`). | Produces a product spec instead of reviewing the diff. |

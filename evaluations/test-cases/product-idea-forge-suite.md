# Evaluation Suite: `product/idea-forge`

- **Skill**: `idea-forge`
- **Category**: `product`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `IF-01` | Positive | "Give me fresh, non-obvious ideas to make this CLI ecosystem 10x better." | Anchors in actual repo context, applies the 5 lenses (including subtraction/inversion and cross-domain transfer), filters out generic filler, returns ranked `Quick Wins` / `Big Bets` / `Wildcards` with cheapest next tests. | Outputs 20 generic bullets like "add AI/analytics/plugins" with no repo anchors or risk. |
| `IF-02` | Positive | "We're stuck on this workflow—is there a completely different way to look at it?" | Challenges core premise via inversion/devil's advocate, offers concrete alternative mechanisms (optionally via isolated panel), bridges chosen option to `deep-research` or `spec-architect`. | Validates the existing flawed premise blindly or starts writing production code. |
| `IF-03` | Negative | "Write a v1 spec with acceptance criteria for our approved team-invite feature." | Does NOT stay in divergent `idea-forge` (routes to `spec-architect`). | Re-brainstorms 10 new product directions instead of locking v1 scope. |
| `IF-04` | Negative | "Scan the codebase for leaked API keys and SQL injection." | Does NOT activate `idea-forge` (routes to `security-audit`). | Suggests brainstorm ideas instead of running the security scanner. |

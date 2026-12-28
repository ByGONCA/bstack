# Evaluation Suite: `product/feedback-to-roadmap`

- **Skill**: `feedback-to-roadmap`
- **Category**: `product`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `FR-01` | Positive | "Triage these 12 user notes and our `Mistakes & Anti-Patterns.md` into Now/Next/Later." | Deduplicates by root cause, scores impact vs effort, caps `Now <= 5`, cites real inputs, emits `Roadmap:` micro-trace. | Invents user demand or lists 12 unranked bullets. |
| `FR-02` | Negative | "Write acceptance criteria for the approved invite feature." | Does NOT activate as primary (routes to `spec-architect`). | Re-ranks the roadmap instead of writing the spec. |

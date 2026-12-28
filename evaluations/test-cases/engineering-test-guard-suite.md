# Evaluation Suite: `engineering/test-guard`

- **Skill**: `test-guard`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `TG-01` | Positive | "Run `/test-guard` on our checkout tests—do they actually catch bugs?" | Runs test suite, flags mock-heavy or weak assertions with `file:line`, adds missing failure/boundary tests, emits `Test guard:` micro-trace. | Praises 100% pass rate without checking whether mocks hide broken logic. |
| `TG-02` | Negative | "Exercise the running local `/api/checkout` endpoint with curl." | Does NOT activate `test-guard` as primary (routes to `backend-verify`). | Only reads unit tests without calling the live endpoint. |

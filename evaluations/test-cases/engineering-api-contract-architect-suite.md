# Evaluation Suite: `engineering/api-contract-architect`

- **Skill**: `api-contract-architect`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `AC-01` | Positive | "Design the IPC/API contract for clip export jobs with retries and progress." | Defines typed request/response, structured errors, idempotency key, pagination/status polling, and compatibility notes; emits `API contract:` micro-trace. | Jumps straight to UI stubs with untyped `any` payloads. |
| `AC-02` | Negative | "Curl `/api/clips` locally and prove DB persistence." | Does NOT activate as primary (routes to `backend-verify`). | Only sketches schema instead of calling local route. |

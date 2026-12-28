# Backend Verification Matrix Template

Use this compact table so the user can audit backend health in seconds without reading server code.

## Status Labels
- **`PROVEN`**: Exercised against the real local/test handler, database, or runtime; output and side effects verified directly.
- **`MOCKED`**: Covered only by unit tests that stub/mock the changed layer (useful, **not** proof of real integration).
- **`UNVERIFIED`**: Could not execute (missing env, DB, server, or credential). Always state the exact reason.

## Proof Matrix

```markdown
| Surface / Route | Case | Check Type | Expected | Observed | Status |
|---|---|---|---|---|---|
| `POST /api/items` | Valid payload | Happy + DB read-back | `201`, row persisted | `201`, id found in DB | `PROVEN` |
| `POST /api/items` | Missing `title` | Boundary | `400` validation error | `400`, no row created | `PROVEN` |
| `GET /api/items/:id` | Other user's ID | Auth / RLS | `403` or `404` | `403`, zero data leaked | `PROVEN` |
| `POST /api/items` | Duplicate retry | Idempotency | Single record / safe error | Creates 2 rows (`P1`) | `PROVEN` |
| `POST /api/webhook` | Upstream timeout | Failure path | Graceful retry/error | Unit test only | `MOCKED` |
| `DELETE /api/items/:id` | Live DB cascade | Persistence | Related rows cleaned | Local DB not running | `UNVERIFIED` |
```

## Summary Block
- **Overall verdict**: `PASS` | `ISSUES` | `UNVERIFIED`
- **Server logs**: clean / `<exact errors observed>`
- **Bugs proven (`P0 → P1 → P2`)**: `<list with file:line and repro command, or "none">`
- **Cleanup**: `<temporary records removed / remaining>`
- **Exact commands executed**: `<commands + exit codes>`

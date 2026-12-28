---
name: backend-verify
description: Verify backend APIs, workers, queries, and persistence against real behavior (happy path, boundaries, errors, auth/RLS, idempotency, logs) and emit a PROVEN/MOCKED/UNVERIFIED matrix. Use on /backend-verify or after backend/API/DB changes; not for static diff review (cold-review) or UI polish.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Backend Verify (`/backend-verify`)

## Mission

Prove that backend logic **actually works in reality**—not just that it compiles or passes heavily mocked tests—and present the proof in a short table a non-specialist can audit in 10 seconds.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Exercising real endpoints, server actions, CLI/worker handlers, queries, or migrations changed by the task.
  - Verifying status codes, response shapes, persisted side effects, failure paths, auth boundaries, idempotency, and server logs.
  - Labeling every check honestly: `PROVEN` (real path ran), `MOCKED` (simulated layer), or `UNVERIFIED` (could not execute).
- **Out of scope**:
  - Mutating **production** databases, billing live customers, sending real external emails/webhooks, or running destructive migrations without explicit user approval.
  - Visual/UI alignment or CSS polish (use the UI design pipeline).
  - General code/diff review across unrelated modules (use `/cold-review`).

## Safety Gate (Always Check First)

Before running any mutating check:
- Confirm you are targeting **local, dev, test, or ephemeral sandbox** state—never production data.
- Use synthetic test records and clean them up (or rollback) after verification.
- Never print secrets, API keys, tokens, or PII in output tables or logs.

## Verification Procedure (6 Dimensions)

Load `references/backend-test-matrix.md` to structure the report. For every changed backend surface (route, handler, query, job, webhook):

1. **Happy path + persistence proof**: Send a valid request/input, verify HTTP status/return value, response schema, **and** read back persisted state (DB row, file, queue item, or state transition) rather than trusting the response alone.
2. **Invalid & boundary inputs**: Test missing required fields, wrong types, empty strings, zero/negative numbers, nonexistent IDs, oversized payloads, and unexpected characters. Expect clean `4xx`/typed errors—never `500` stack dumps.
3. **Failure & error-path handling**: Confirm upstream failures, timeouts, or bad records return explicit errors without swallowing exceptions, returning fake empty success, or leaking internals/secrets.
4. **Auth, ownership & boundaries**: When the surface is protected, verify:
   - Unauthenticated request → denied (`401`).
   - Wrong user/tenant accessing someone else's resource → denied (`403` / empty RLS scope).
   - No obvious path traversal, injection, or mass-assignment on writable fields.
5. **Idempotency & repeat-safety**: For critical mutations (create, webhook, retryable job, delete), invoke twice or simulate retry and verify no duplicate record, double charge, or corrupted state.
6. **Logs & side effects**: Inspect server/test console output (filtered to errors, warnings, and summary—not raw log dumps) for unhandled rejections, leaked tokens, or leftover stray state.

## Anti-Mock Honesty Rule

- A test that mocks the exact layer changed (e.g., mocks the DB query while editing SQL/RLS, or mocks the HTTP handler while editing validation) counts as **`MOCKED`**, **never `PROVEN`**.
- If no local server, database, or credential exists to run a real check, mark it **`UNVERIFIED`** with the exact blocker and the command needed to prove it.

## Optional `poteto-mode` Harmony

Works standalone on any provider. When `poteto-mode` is active, this directly fulfills `Prove It Works` and `Test Behavior, Not Implementation` for backend surfaces.

## Constraints

- Never claim backend is "working" or "bug-free" while any critical route/auth/mutation check is `UNVERIFIED` or `MOCKED` only.
- Never hit production endpoints or delete real data during verification.
- Never hide failing checks or swallow non-zero exit codes in summaries.
- Always clean up temporary test records created during local verification (or note what remains).

## Completion Criteria

- Lead with 1 micro-trace line: `Backend: <PASS|ISSUES|BLOCKED> (<N> proven, <N> mocked, <N> unverified)`.
- Readable proof matrix emitted (`references/backend-test-matrix.md`) covering every changed backend surface.
- Every row carries an honest status (`PROVEN` | `MOCKED` | `UNVERIFIED`), exact command/evidence, and any proven bug ranked `P0 → P1 → P2`.
- Explicit summary stating whether the backend change is **`PASS`** (zero `P0`/`P1`, critical paths `PROVEN`), **`ISSUES`** (bugs proven), or **`BLOCKED` / `UNVERIFIED`** (missing environment/proof).

## References

- `references/backend-test-matrix.md` — Output proof matrix template, status definitions, and quick check commands.
- Companion skills: `cold-review` (zero-context specialist bug/security review), `ship-guard` (parent end-to-end release gate).

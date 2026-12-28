---
name: api-contract-architect
description: Design and verify typed API/IPC/event contracts (schemas, errors, pagination, idempotency, versioning). Use before linking frontend/backend; not for live tests (backend-verify).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# API Contract Architect

## Mission

Eliminate frontend/backend mismatch bugs by defining **explicit, typed, backward-compatible contracts** (inputs, outputs, errors, pagination, idempotency) before wiring code across boundaries.

## Scope & Boundaries

- **In scope (`engineering`)**: REST/RPC/GraphQL/IPC/webhook payload schemas, error envelope shapes, cursor/offset pagination, idempotency keys, versioning, and additive-vs-breaking change checks.
- **Out of scope**: Live HTTP/DB smoke testing (`backend-verify`) or UI layout (`responsive-layout-architect`).

## Workflow

1. **Inspect existing boundaries**: Check existing route types, IPC handlers, client fetchers, and error formats so new endpoints match repo conventions.
2. **Define the minimal contract**:
   - Request/response schema (explicit nullable/optional fields, bounds, units/timezones).
   - Structured error shape (`code`, safe `message`, `retryable`, HTTP/IPC status — no stack traces).
   - Pagination (`cursor` or `limit`/`offset` with max cap) and idempotency key for retryable mutations.
3. **Check backward compatibility**: Flag breaking renames/removals/type narrows before merging; prefer additive expand-then-deprecate changes.
4. **Verify & report**: Lead with 1 micro-trace (`API contract: <SAFE|BREAKING> (<N> endpoints/events checked)`) and list exact mismatches or proposed contract diff.

## Constraints

- Never expose internal DB columns, secrets, or stack traces in public contract schemas.
- Never silently change an existing field type or meaning across a shared boundary.

## Completion Criteria

- Micro-trace emitted; request, response, error, pagination/idempotency, and compatibility checks covered.

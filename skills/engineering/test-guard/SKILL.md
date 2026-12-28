---
name: test-guard
description: Audit and write behavioral tests—catching fake/mock-heavy tests that pass when code breaks, missing edge cases, and flaky patterns. Use on /test-guard or before trusting test suites; not for live API checks (backend-verify) or diffs (cold-review).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Test Guard (`/test-guard`)

## Mission

Ensure tests **actually prove the code works**—catching hollow tests that mock the logic under test, brittle assertions tied to internals, missing boundary/error cases, and flakiness.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Auditing existing tests for false confidence (always-true assertions, mocking the unit under test, swallowed errors, skipped/todo tests hiding failures).
  - Authoring focused behavioral tests (happy path, invalid/boundary input, failure path, regression proof).
  - Eliminating flakiness (timers, unsorted FS ordering, shared temp dirs, wall-clock drift).
- **Out of scope**:
  - Live server/DB/auth checks (`backend-verify`) or broad diff/security review (`cold-review`, `security-audit`).

## Workflow

1. **Run the suite first** (filtered to summary + failures) to establish baseline pass/fail and skipped counts.
2. **Audit test quality against 4 defects**:
   - **Mocking the real seam**: mocks the exact parser, query, validator, or handler being changed.
   - **Tautological / weak assertions**: only checks `toBeDefined()`, `status === 200`, or snapshots without asserting real behavior/side effects.
   - **Missing failure/boundary paths**: happy-path only; ignores empty input, malformed data, unauthorized access, or thrown errors.
   - **Flake traps**: shared mutable fixtures, arbitrary `sleep()`, `readdir` without `.sort()`, hardcoded ports/timestamps.
3. **Write / strengthen the smallest high-value tests**:
   - Assert observable outputs and side effects (not private helpers).
   - For bug fixes, verify the regression test **fails without the fix** and **passes with it**.
4. **Emit compact report**: Lead with 1 micro-trace (`Test guard: <PASS|WEAK> (<pass>/<total> run, <N> gaps fixed/flagged)`), ranked findings (`P0` fake/passing-broken → `P1` missing critical edge case → `P2` brittle/flake), and exact command exit status.

## Constraints

- Never delete or `.skip` a failing test to turn CI green.
- Never claim a test catches a bug without reasoning through (or executing) the failing condition.

## Completion Criteria

- Test suite executed (or blocker marked `UNVERIFIED`).
- Micro-trace emitted + every flagged test cites `file:line` and concrete failure mode.

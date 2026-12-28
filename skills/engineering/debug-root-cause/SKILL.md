---
name: debug-root-cause
description: Hypothesis-driven root-cause debugging and perf investigation—reproduce first, trace the first broken invariant, fix the cause, and prove before/after. Use on tricky bugs, flakes, or slow paths; not for code review (cold-review) or UI polish.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Debug Root Cause (`/debug`)

## Mission

Stop guess-and-patch debugging. Reproduce the failure or latency issue deterministically, trace it to the **first place the system violated an invariant**, fix the root cause cleanly, and prove the fix with a failing-before / passing-after check.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Crash diagnostics, logic bugs, race conditions, flaky tests, state corruption, and performance/latency bottlenecks.
  - Minimal reproducible test cases, binary search (`git bisect` / input reduction), targeted instrumentation, and before/after profiling proof.
- **Out of scope**:
  - Speculative refactors unrelated to the bug or silent workarounds (`try/catch` swallowing errors, arbitrary `sleep()` hacks).
  - Pre-merge multi-lens code review (`cold-review`) or broad security audits (`security-audit`).

## Workflow

1. **Reproduce first (observable failure)**:
   - Capture the exact failing command, input, stack trace, or timing measurement before touching code.
   - If intermittent/flaky, isolate the trigger condition (seed, concurrency, timezone, cache state, env var) until reproducible or explicitly mark reproducibility limits.
2. **Form falsifiable hypotheses (max 2–3)**:
   - Read the actual failing code path and recent diffs—never guess from filenames alone.
   - Rank hypotheses by likelihood and test the cheapest discriminating check first (load `references/root-cause-playbook.md` for tricky concurrency, flaky, or latency classes).
3. **Trace to the first broken invariant**:
   - Walk backward from the symptom to the exact boundary where valid state first became invalid.
   - **2-strike rule**: If two fix attempts sharing the same assumption fail, stop patching—write the assumption down and test it directly.
4. **Apply the minimal root-cause fix**:
   - Fix the underlying cause rather than masking downstream symptoms (a guard is valid only when the handled state is genuinely legitimate).
   - Remove all temporary debug logs/instrumentation before finishing.
5. **Prove before/after & lock in a regression test**:
   - Add a focused regression test that fails without the fix and passes with it (or measured before/after latency/memory numbers for perf bugs).
   - Emit a compact **Root-Cause Report**: Symptom → Reproduction → Root Cause (`file:line`) → Fix → Before/After Proof.

## Constraints

- Never claim a bug is fixed without re-running the exact failing reproduction.
- Never hide a bug behind silent catches, retries, or sleeps unless the root cause is genuinely transient external I/O.
- Never leave temporary debug prints or profiler artifacts in the workspace.

## Completion Criteria

- Lead with 1 micro-trace line: `Debug: fixed root cause (<file:line>) — before/after verified`.
- Exact root cause identified with `file:line` evidence.
- Failing reproduction now passes (with regression test or measured before/after benchmark).
- All temporary instrumentation removed.

## References

- `references/root-cause-playbook.md` — diagnostic tactics for logic bugs, flaky tests, races, and performance bottlenecks.

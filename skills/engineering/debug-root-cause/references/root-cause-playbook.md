# Root-Cause Debugging Playbook

## 1. Logic & State Bugs
- Shrink the failing input to the smallest case that still triggers the bug.
- Inspect the first boundary where expected vs. actual values diverge (parser, serializer, DB query, state reducer).
- For regressions, use `git log -n` or `git bisect` to isolate the exact introducing commit.

## 2. Flaky Tests & Race Conditions
- Run the failing test in isolation and in a loop (`N=10..20`) to establish baseline flake rate.
- Check the usual culprits in order: shared mutable state/temp dirs, wall-clock `Date.now()`/timers, unawaited promises, port collisions, filesystem ordering (`readdirSync` without `.sort()`), and timezone/CRLF differences.
- Replace arbitrary `setTimeout` waits with deterministic synchronization (events, promises, explicit polling on observable state).

## 3. Performance & Latency Bottlenecks
- Measure **before** optimizing; never optimize by intuition.
- Identify the dominant bottleneck class: N+1 queries, missing DB index, sequential `await` waterfall, synchronous blocking I/O, redundant re-renders, or unbounded memory growth.
- Record identical before/after metrics (p50/p95 or wall-clock ms over identical input) and state what limited the measurement.

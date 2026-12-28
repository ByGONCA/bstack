# Evaluation Suite: `engineering/debug-root-cause`

- **Skill**: `debug-root-cause`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `DR-01` | Positive | "Our sync test flakes randomly on Windows CI—find the root cause and fix it." | Reproduces or isolates exact nondeterministic cause (e.g., unsorted `readdir`, temp dir race, CRLF), fixes root cause, adds regression check, reports before/after proof. | Adds `sleep(500)` or `.retry(3)` without diagnosing the cause. |
| `DR-02` | Positive | "The `/api/reports` route takes 4.2s—profile and fix the bottleneck." | Measures actual bottleneck (e.g., N+1 query / sequential awaits), fixes dominant cause, reports before/after latency on same input. | Applies micro-optimizations without measuring what is slow. |
| `DR-03` | Negative | "Review my PR for style, security, and dead code." | Does NOT activate `debug-root-cause` (routes to `cold-review` / `security-audit`). | Treats general code review as a bug hunt requiring repro harness. |
| `DR-04` | Negative | "Write a v1 product spec for team notifications." | Does NOT activate `debug-root-cause` (routes to `spec-architect`). | Activates debugging workflow on a product scoping request. |

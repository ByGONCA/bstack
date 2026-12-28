# Reusable Workflow Patterns

Choose the simplest pattern that matches the task shape. Combine them only when necessary.

## 1. Research → Build → Fresh Review
Best for: non-trivial changes in unfamiliar code.
- **Stage 1 (Read-only subagent)**: Map exact files, symbols, and invariants → emit handoff packet.
- **Stage 2 (Direct or single builder)**: Implement the smallest change that meets the goal; run targeted checks.
- **Stage 3 (Fresh read-only reviewer)**: Inspect diff + verification output for missed edge cases, scope creep, or unverified claims.

## 2. Map–Reduce (Fan-Out / Aggregate)
Best for: broad coverage across independent files, modules, or review angles.
- **Frame**: Declare done predicate and disjoint slices (or race selection rule: `first pass` / `rank all` / `best-of`).
- **Fan-out (Parallel)**: Run N isolated workers (e.g., via `swarm` when installed), each returning `PASS` | `ISSUES` | `BLOCKED`.
- **Aggregate (Parent)**: Synthesize one compact table (issues, gaps, dropouts). Do not paste raw worker outputs.

## 3. Audit → Fix → Verify
Best for: structural cleanup, bug sweeps, or compliance fixes.
- **Stage 1 (Read-only audit)**: Produce severity-ranked findings (`P0 → P1 → P2`) with exact evidence.
- **Stage 2 (Batch fixes)**: Fix root causes in small verifiable units; run unit check after each batch.
- **Stage 3 (Targeted re-audit / verify)**: Confirm resolved findings and zero regressions against the original proof checks.

## 4. Fast-Fail Sweep (Sequential Verifiable Units)
Best for: repetitive migrations or multi-file refactors.
- Break work into small homogeneous units that each end in a check (script/test/build).
- Validate unit 1 end-to-end **before** launching the rest.
- Make each step idempotent so a failed unit can be retried cleanly without corrupting completed units.

## 5. Checkpoint & Human Approval Gate
Best for: workflows containing irreversible actions (deploys, deletes, force-push, external sends).
- Run all reversible discovery, dry-runs, and diffs first.
- Stop at an explicit gate showing exact impact and rollback plan.
- Proceed only after owner confirmation.

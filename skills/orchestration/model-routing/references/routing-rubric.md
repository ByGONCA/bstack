# Task-to-Tier Routing Rubric

## Subagent ROI Thresholds
- **Skip subagent (`direct`)**: <=3 known files, <150 lines changed, or simple lookup.
- **Skip LLM (`script`)**: Deterministic formatting, linting, counting, scanning, or registry generation.
- **Spawn subagent**: >=4 files to inspect/edit, heavy log/doc search that would bloat parent context, video/clip or image-batch inspection (so frames stay out of coding turns), or 2–4 independent parallel lanes.

## Routing Matrix

| Task Type | Recommended Tier | Workspace | Required Guardrail |
|---|---|---|---|
| Deterministic lint, scan, format, count | **Script (no LLM)** | Local | Exit code + diff |
| 1–3 known files / small edit | **Direct (parent)** | Local | Verify edit directly |
| File inventory, doc drift sweep, log triage | **`light`** | `inherit` (read-only) | Exact scope + `<=25`-line `file:line` report |
| Multi-file codebase or web research lens | **`standard`** *(or `light` for pure inventory)* | `inherit` (read-only) | Parent spot-checks P0/P1 citations |
| Video/clip or image-batch QA inspection | **`standard`** *(or `heavy` for subtle timing/judgment)* | `inherit` (read-only, 1/clip) | Low FPS first + `<=20`-line timestamped report; parent only checks 3–5s flagged excerpts |
| Bounded code implementation from approved spec | **`standard`** | `share`/`branch` if parallel | Exact interface + must run tests/build |
| Writing targeted unit/regression tests | **`standard`** | Disjoint test file | Confirm test fails without fix & passes with it |
| Ambiguous root-cause debugging / concurrency | **`heavy`** | Parent or isolated | Repro before/after proof |
| Security, auth/RLS, billing, prod migrations | **`heavy`** | Parent mandatory | Independent verification + human gate |
| High-stakes critique / contested architecture | **`diverse-panel`** | Read-only isolated | Parent reconciles disagreements |

## Quality Guardrails for Delegated Tiers
1. **Tight brief beats retries**: Include exact paths, explicit read budget, forbidden edits, and binary verification command.
2. **Use `standard` (not `light`) for real code generation**: Balanced mid-tier models write clean, passing code on try 1 while still saving strong-model quota; ultra-light models often burn more tokens in fix loops.
3. **1-strike escalation**: On any reasoning or invariant failure, promote immediately one tier up in a **fresh** subagent with the prior report attached.
4. **Parent owns truth**: Never relay a worker's `PASS` without checking the actual diff or command output.

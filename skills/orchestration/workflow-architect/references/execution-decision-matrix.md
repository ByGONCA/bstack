# Execution Decision Matrix

Pick the **lowest-cost reliable mechanism** for each step. Move down the ladder only when the row above fails a constraint (context bloat, determinism, wall-clock time, or isolation).

| Tier | Mechanism | Use When | Avoid When | Example |
|---|---|---|---|---|
| **1** | **Direct execution** | 1–2 small reads/edits; clear scope; context impact is tiny | Bulk logs/scans, risky parallel work, or independent review needed | Fix a typo in one file or answer a targeted question |
| **2** | **Script / deterministic lever** | Repeatable transform, validation, inventory, diff, or batch check | Requires open-ended judgment or prose synthesis | `validate.mjs`, codemod, CSV parser, link checker |
| **3** | **Single subagent** | Heavy context scan or isolated slice where main thread should keep only the summary | Trivial task where dispatch overhead exceeds execution cost | Explore an unfamiliar subsystem and return a 10-line map |
| **4** | **Parallel fan-out** | 2+ independent slices with **disjoint** writable state (or read-only audits) | Slices edit the same file, share mutable DB/branch, or depend on each other | Audit 4 independent modules; fix 3 unrelated test files in parallel |
| **5** | **Staged pipeline** | Dependent phases where stage `N+1` needs stage `N`'s verified artifact or gate | Linear work with zero meaningful intermediate gates | `audit → fix → fresh review → final verify` |

## Fast Heuristic Rules
- **If you're tempted to repeat an instruction twice** → turn it into a Tier 2 script or validator check.
- **If a step only reads large outputs** → put it in Tier 3 so raw logs never bloat the main thread.
- **If two parallel steps might touch the same file** → stop; split the artifact first or serialize them.
- **If the workflow ends with a risky change** → add a fresh-context verification step (Tier 3 read-only) so the builder doesn't grade its own homework.

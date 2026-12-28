# Task-to-Tier Routing Rubric

Use this table to keep smaller models productive **without** degrading correctness.

## Routing Matrix

| Task Type | Recommended Tier | Keep on Parent? | Required Guardrail |
|---|---|---|---|
| Deterministic rename, lint, format, count | **Script (no LLM)** | Yes (run command) | Exit code + diff |
| 1–2 small edits in known file | **Direct (parent)** | Yes (avoid spawn overhead) | Verify edit |
| Repo scan, file lookup, log/test triage | **`light`** | Summary only | Exact search goal; return `file:line` pointers, not dumps |
| Mechanical edits following an approved spec | **`light`** | Diff review | Exact file paths + automated test/build check |
| Boilerplate unit tests from explicit behavior list | **`light`** | Assert review | Run test suite; confirm tests fail on broken behavior |
| Docs/README sync from verified facts | **`light`** | Fact check | Link check / exact file citations |
| Feature implementation across multiple files | **`standard`** | Plan & final review | Targeted tests + diff inspection |
| Non-trivial bug fix (unclear root cause) | **`standard` → `heavy`** | Diagnosis & sign-off | Repro test proving root cause fixed |
| Auth, security, permissions, migrations, data deletion | **`standard` / `heavy`** | Mandatory | Strict review + human gate for irreversible ops |
| Contested architecture or high-stakes critique | **`diverse-panel`** | Final decision | Compare disagreements across model families |

## The 4 Quality Rules for Using `light`
1. **Tight brief beats big model**: Give exact paths, examples, and forbidden edits. Vague prompts waste more tokens on cheap retries than one good `standard` run.
2. **One artifact, one check**: Every `light` task ends with a binary check (`node --test`, `tsc`, validator, grep count, or exact diff).
3. **One strike for reasoning failures**: If `light` misunderstands the problem or breaks invariants, escalate immediately to `standard` with a fresh brief carrying the prior report.
4. **Never delegate judgment blindly**: Let `light` gather evidence and draft bounded changes; keep framing, trade-offs, and final approval on the parent model.

## Anti-Patterns
- Using `heavy` to grep files, read long logs, or run repetitive test commands.
- Sending a vague "improve this module" prompt to `light` with no spec or test.
- Retrying a failing `light` worker 3–5 times instead of escalating once.
- Dropping `light` workers onto security, billing, or irreversible migrations.

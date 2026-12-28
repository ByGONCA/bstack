---
name: ship-guard
description: Parent quality gate (/ship-guard quick|full) composing worktree curation, real and backend verification, zero-context /cold-review, P0/P1 fix loop, and one READY TO SHIP or BLOCKED verdict. Use on /ship-guard before trusting or shipping work.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Ship Guard (`/ship-guard`)

## Mission

Provide **one reliable parent slash command** to take work from "looks done" to **verified, reviewed, and honestly cleared** (`READY TO SHIP` | `BLOCKED`)—by orchestrating Bstack's focused skills in strict order without duplicating their internals.

## Modes

| Mode | When to Use | Stages Run |
|---|---|---|
| **`/ship-guard quick`** | Small, localized, **low-risk** change only. **Forbidden** whenever auth/RLS/crypto, DB migrations, payments, or dependencies changed (upgrade automatically to `full`) | Real tests/build → 1–2 `/cold-review` lenses → final verdict |
| **`/ship-guard full`** *(default for features, merges, backend, risky fixes)* | Multi-file work, worktree merges, API/DB/auth/migrations/deps, or release prep | Worktree integration (if any) → full test/build + conditional guards (`/backend-verify`, `/security-audit`, `/migrate`, `/deps-guard`, `/test-guard`) → multi-lens `/cold-review` (with `diverse-panel` if critical) → fix & re-verify → final verdict |

## Pipeline Order (Do Not Skip Gates)

1. **Integrate (only if parallel worktrees/branches are pending)**
   - Invoke **`worktree-merge-curator`** (`/merge-worktrees`) to inventory, resolve overlaps, and land changes cleanly on the target branch.
   - Skip when working on a single branch/tree.

2. **Idea & Scope Sanity Check (Parent Model — Strong Tier)**
   - Confirm the change solves the user's actual goal with the **smallest coherent diff** (no dead code, leftover debug prints, or unrelated churn).
   - If `poteto-mode` is active, apply its simplicity and `Prove It Works` standards.

3. **Real Verification (Tests + Risk-Triggered Guards)**
   - Run the project's actual validation, typecheck, build, and test commands.
   - Whenever API routes, server actions, workers, queues, auth, or database/persistence logic changed, invoke **`backend-verify`** (`/backend-verify`) to produce the `PROVEN` | `MOCKED` | `UNVERIFIED` matrix.
   - Whenever auth, RLS, secrets, file uploads, webhooks, or payment logic changed, run **`security-audit`** (`/security-audit`) before signing off.
   - Whenever SQL/ORM schema or migration files changed, run **`db-migration-guard`** (`/migrate`) to verify expand-contract safety, locks, indexes, and RLS.
   - Whenever `package.json`, lockfiles, CI workflows, OAuth scopes, or external dependencies changed, run **`deps-and-permissions-guard`** (`/deps-guard`) before signing off.
   - Whenever tests were added/modified or critical behavior lacks trustworthy assertions, run **`test-guard`** (`/test-guard`) to catch mock-only or hollow tests.
   - In `full` mode, when frontend layout, styling, or interactive UI changed, run a targeted **`ui-alignment-ruler`** / **`ui-anti-slop`** check before signing off.

4. **Independent Zero-Context Review (`/cold-review`)**
   - Invoke **`cold-review`** using **fresh, read-only** specialist subagents with zero chat history.
   - Choose lenses matching the real risk (Bugs, Error Paths, Security, Tests, Simplicity).
   - Use **`model-routing`** tiers: deterministic scripts for mechanical checks, **`standard` minimum (never `light`)** for `/cold-review`, and `heavy` / `diverse-panel` for critical security, DB, or concurrency checks.

5. **Fix Loop (Only for Proven `P0` / `P1` Defects)**
   - If Steps 3 or 4 prove any `P0` or `P1` defect, fix the root cause (never hide the symptom) using a **fresh** builder brief (`subagent-designer`) carrying a compact **`context-handoff`** packet.
   - Re-run the **exact failed gates** (Step 3 + targeted Step 4 `/cold-review`) after fixing.
   - **2-strike rule**: if two fixes sharing the same assumption fail the same gate, stop guessing—write the premise down, test it directly, or escalate `BLOCKED`.

6. **Final Verdict (One Compact Report)**
   Emit **one** honest summary replacing separate stage dumps (lead with 1 micro-trace line: `Ship guard (<quick|full>): <READY TO SHIP|BLOCKED> — P0=<n>, P1=<n>`):
   - **Verdict**: `READY TO SHIP` *(zero `P0`/`P1`, critical checks `PROVEN`)* **or** `BLOCKED` *(proven `P0`/`P1` open or critical path `UNVERIFIED`)*.
   - **Worktrees merged**: `<summary or "n/a">`.
   - **Verification proof**: exact commands run + exit codes; backend matrix summary (`PROVEN` / `MOCKED` / `UNVERIFIED`).
   - **Cold review findings**: resolved vs. remaining (`P0 → P1 → P2`) with `file:line`.
   - **Unverified gaps & risks**: anything that could not be exercised locally.
   - **Pause before irreversible actions**: never deploy, force-push, delete branches/worktrees, or send external messages without explicit owner approval.

## Optional `poteto-mode` Harmony

Works standalone on any provider. When `poteto-mode` is active:
- Honor `worker.md` kickoff line on spawned subagents (`subagent-designer` / `cold-review`) and the host's configured role tiers (`model-routing`).
- Keep the final verdict short, declarative, and grounded in real evidence—no celebratory claims without proof.

## Constraints

- Never duplicate child checklists inline; route to the owning skill (`worktree-merge-curator`, `backend-verify`, `cold-review`, `model-routing`, `subagent-designer`, `context-handoff`).
- Never report `READY TO SHIP` if any `P0`/`P1` defect remains open or if changed critical backend paths are `UNVERIFIED`.
- Never allow `/ship-guard` to perform irreversible writes (deploy, push, delete worktrees, mutate prod data) without explicit owner approval.

## Completion Criteria

- All stages required by the active mode (`quick` or `full`) actually executed (or explicitly marked `UNVERIFIED` with exact blocker).
- One consolidated verdict (`READY TO SHIP` | `BLOCKED`) emitted with exact commands, proof status, findings, and open gaps.

## References

- Composed skills:
  - `worktree-merge-curator` — parallel worktree curation & overlap merging
  - `backend-verify` — real backend proof matrix (`PROVEN` | `MOCKED` | `UNVERIFIED`)
  - `security-audit` — deterministic secret/sink scan + OWASP/auth/RLS audit
  - `db-migration-guard` — zero-downtime SQL/ORM migration, lock, index, and RLS guard
  - `deps-and-permissions-guard` — dependency URL/version/script/scope audit
  - `test-guard` — behavioral test quality & mock-drift audit
  - `ui-alignment-ruler` / `ui-anti-slop` — conditional frontend alignment & polish gate
  - `cold-review` — zero-context read-only specialist bug/error/security review
  - `model-routing` — cost/quality tier selection (`light`/`standard`/`heavy`/`diverse-panel`)
  - `subagent-designer` — fresh builder briefs for fix rounds
  - `context-handoff` — compact packets between stages/fix rounds

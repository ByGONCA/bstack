---
name: model-routing
description: Route tasks and subagents to neutral tiers (direct, light, standard, heavy, diverse-panel) using a Subagent ROI gate, keeping judgment on the strong model and verifiable research/bounded code on mid/light tiers with fast escalation. Use when choosing subagent models; not for DAGs (workflow-architect) or briefs (subagent-designer).
license: MIT
metadata:
  author: Bstack
  version: "1.2.1"
---

# Model Routing

## Mission

Maximize **quality per unit of strong-model quota**—never waste strong-model tokens on bulk reads or mechanical work, and never degrade quality by dumping ambiguous reasoning onto weak models or spawning subagents for tiny tasks.

## Core Truth (Subagent Economics)

Spawning a subagent **increases total raw tokens** (cold prompt + tool schemas + summary round-trip). Subagents pay off **only** when they buy at least one of:
1. **Strong-model quota savings** (offloading 20k–100k read/code tokens to a cheaper `light`/`standard` tier).
2. **Clean parent context** (keeping 30+ inspected files out of the main model's window so judgment stays sharp).
3. **Wall-clock parallelism** (2–4 independent lanes running concurrently).

**Subagent ROI Gate (Check Before Spawning):**
- **<=3 files or <150 lines or tightly coupled edits** → run **direct** on the parent model (do **not** spawn).
- **Broad context gathering / multi-file research (`>=4` files)** → **proactively offload** to 1–3 **`standard`**-tier `research` workers (not `light`; reserve `light` only for narrow mechanical inventory) returning a `<=25`-line Context Packet (`file:line` pointers, facts, constraints) so the `heavy` parent stays clean and saves quota.
- **Direct surgical context vs. blind review**: Feed focused research/execution workers a compact direct Context Packet (`file:line` + goal + 2–3 constraints) to skip discovery churn; keep `/cold-review` workers strictly zero-chat-history.
- **Heavy media or external reference sets (videos/clips, image batches, 2+ design URLs/component repos)** → **proactively offload** to disposable read-only **`standard`** inspectors (1 per clip/ref; **`heavy`** for subtle creative/timing judgment), returning a `<=20`-line report (timestamps or `Adopt/Adapt/Reject`). Never keep frames or third-party HTML/CSS trapped in the parent coding context across turns; open only a 3–5s excerpt or 1–2 frames on the parent to confirm ambiguous findings.
- **Deterministic transform, count, lint, or scan** → run a **script** (zero LLM cost, zero variance).

## Responsibility Split (4 Neutral Tiers)

| Tier | Best For | Workspace | Required Gate |
|---|---|---|---|
| **`light`** *(fastest/cheapest)* | Read-only inventory, file/doc drift sweeps, log triage, mechanical checklist checks | `inherit` (read-only) | Exact target paths + `<=25`-line pointer return |
| **`standard`** *(balanced workhorse)* | **Multi-file research/audit**, **bounded code implementation** from an approved spec/interface, writing targeted tests, docs sync | `inherit` (read) or isolated `share`/`branch` (write) | Binary check (test/build/lint) + parent diff spot-check |
| **`heavy`** *(strongest reasoning)* | Framing goals, architecture, security/auth/RLS, subtle/ambiguous root-cause debugging, final judgment & merge sign-off | Parent or fresh isolated worker | Real artifact proof + independent review |
| **`diverse-panel`** *(2–3 distinct families)* | High-stakes architecture critique, contested design, critical security second opinion | Read-only isolated workers | Parent synthesizes disagreements directly |

## Routing Procedure

1. **Script first, direct second**: Eliminate any step a deterministic script or 1-turn direct edit solves cleanly.
2. **Pass the Subagent ROI Gate**: Only spawn when context isolation, parallelism, or quota offloading genuinely outweighs spawn overhead.
3. **Match tier to cognitive risk** (see `references/routing-rubric.md`):
   - **Never** send multi-file feature coding or nuanced bug-hunting to `light`—use `standard` (balanced tier) for bounded coding/research so it succeeds on the first try instead of burning retries.
   - Reserve `light` for narrow, mechanical, objectively verifiable tasks.
   - Keep framing, security boundaries, irreversible actions, and final diff review on the strong parent (`heavy`).
4. **Enforce 1-strike escalation (zero cheap retry loops)**:
   - Mechanical slip (typo, missing path, CLI flag): 1 retry in a fresh brief.
   - Reasoning failure, broken invariant, or scope confusion: **stop retrying on the lower tier**. Escalate immediately (`light` → `standard` → `heavy`) in a **fresh** subagent carrying the original brief + prior failure report.
5. **Verify on the parent & emit 1-line dispatch trace**: Whenever spawning a worker, log 1 concise line (`Subagent: <role> (<model/tier>, <effort/mode>) — <scope>`) so the user sees routing choices transparently. Spot-check `file:line` findings and inspect actual `git diff` + real command exit codes before trusting any worker's `PASS`.

## Host Mapping & `poteto-mode` Harmony

Keep canonical workflows neutral (`light` | `standard` | `heavy` | `diverse-panel`) and translate at dispatch time using `references/tier-mapping-guide.md`. When `poteto-mode` is active, honor the host's configured role tiers (e.g., `swarm workers` for mechanical/verification workers, stronger lines for judgment and core code).

## Constraints

- Never spawn a subagent for trivial 1–2 file edits or single lookups.
- Never downgrade security, auth/RLS, payments, irreversible migrations, or ambiguous architecture to `light`.
- Never hardcode vendor model slugs inside reusable Bstack specs or briefs.
- Never trust a lower-tier worker's `PASS` without verifying the real diff or test output.

## Completion Criteria

- Every step is classified as `script`, `direct`, or a neutral tier (`light` | `standard` | `heavy` | `diverse-panel`).
- Subagent ROI Gate respected (no wasteful spawns on tiny tasks).
- Every delegated slice states its verification gate and 1-strike escalation trigger.

## References

- `references/routing-rubric.md` — Task-to-tier matrix, ROI thresholds, and escalation rules.
- `references/tier-mapping-guide.md` — Provider-agnostic translation guide across hosts.
- Companion skills: `subagent-designer`, `workflow-architect`, `context-handoff`.

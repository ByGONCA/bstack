---
name: model-routing
description: Route tasks and subagents to neutral model tiers (light, standard, heavy, diverse-panel), keeping framing, security, and review on the strong model and bounded verifiable work on light with escalation rules. Use when choosing subagent models or cutting wasted cost.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Model Routing

## Mission

Cut token and cost waste by assigning **bounded, verifiable execution** to smaller/cheaper model tiers (`light`) while reserving the **main/stronger model** (`standard` / `heavy`) for high-leverage judgment—without lowering quality.

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - Choosing a neutral capability tier (`light` | `standard` | `heavy` | `diverse-panel`) for each subagent or task slice.
  - Deciding what stays on the parent (stronger) model vs. what gets delegated down.
  - Defining verification gates and escalation triggers when a smaller model struggles.
- **Out of scope**:
  - Hardcoding vendor-specific model slugs into reusable Bstack specs (map tiers at runtime using host config).
  - Authoring the subagent prompt/brief itself (use `subagent-designer` and pass the chosen tier as `Model capability hint`).
  - Designing the overall DAG or deciding whether a step should be a script instead (use `workflow-architect` first — a deterministic script is always cheaper than *any* LLM).

## Responsibility Split (Core Rule)

| Tier | Who Runs Here | Responsibilities | Quality Gate Required |
|---|---|---|---|
| **Parent / Strong (`standard`–`heavy`)** | Main orchestrating model | Frame goal, choose architecture & invariants, decompose slices, handle security/ambiguous trade-offs, review final diffs, own the final answer | Direct inspection of worker outputs and real checks |
| **Worker / Smaller (`light`)** | Subagents on fast/cheaper tier | File/codebase search & summary, mechanical edits with exact specs, boilerplate tests, running & summarizing commands/lints, formatting, docs sync from explicit facts | **Mandatory** binary check (test/lint/build/exact diff) + tight brief |
| **Hard Slice (`heavy`)** | Fresh subagent or parent | Novel architecture, subtle concurrency/state bugs, multi-module root-cause debugging, high-risk migrations | Proof against real artifact + independent review |
| **Diverse Panel (`diverse-panel`)** | 2–3 distinct model families | High-stakes design critique, contested architecture, independent second opinion | Consolidated comparison of disagreements |

## Routing Procedure

1. **Check script first**: If a step is deterministic (lint, rename, regex inventory, validator), run a script instead of *any* model.
2. **Score delegatability** using `references/routing-rubric.md`. Delegate to `light` **only** when all 4 hold:
   - Narrow, explicit scope (no hidden architecture decisions).
   - Small, pointed context (exact file paths/symbols, not "explore everything blindly").
   - Objective verification exists (command exit code, test, schema check, or exact diff).
   - Low blast radius (easily reviewed and reverted).
3. **Pair with a tight brief**: Smaller models lose quality fastest on vague prompts. Hand the chosen tier to `subagent-designer` so the worker gets exact paths, scope limits, and a `PASS` / `ISSUES` / `BLOCKED` return contract.
4. **Enforce escalation (no cheap retry loops)**:
   - First failure due to a **simple mechanical mistake** (missing path, typo, lint flag): fix once in a fresh `light` brief.
   - First failure due to **reasoning error, broken invariants, or scope confusion**: **stop retrying on `light`**. Promote immediately to `standard` (or `heavy` if genuinely subtle) using a fresh subagent carrying the original brief + prior report.
5. **Always own verification on the parent**: Review worker diffs and real check outputs before declaring `PASS`. Never trust a `light` worker's summary of code it edited without checking the artifact or test evidence.

## Optional `poteto-mode` Harmony

Works standalone on any provider. When `poteto-mode` is installed and active:
- Read role mappings from `~/.cursor/rules/pstack-models.mdc` (if present) rather than overriding them.
- Keep `poteto-mode`'s rule: **verification/mechanical workers** map to the lower/worker tier (`swarm workers`), while **code, prose, and judgment** stay on their stronger configured lines.
- For other hosts (Antigravity, Claude Code, Codex), map the neutral tiers using `references/tier-mapping-guide.md`.

## Constraints

- Never downgrade security-critical logic, auth/crypto/permission boundaries, irreversible operations, or ambiguous architectural decisions to `light`.
- Never skip verification to "save tokens" — unverified cheap output costs more to debug later.
- Never hardcode provider-specific model IDs inside canonical Bstack workflows; use neutral tiers (`light` | `standard` | `heavy` | `diverse-panel`) and translate at dispatch time.
- Never spawn a subagent at all for trivial 1–2 line direct edits (dispatch overhead wastes more tokens than doing it inline).

## Completion Criteria

- Every task slice or subagent has an explicit tier (`light` | `standard` | `heavy` | `diverse-panel` | `direct/script`).
- High-leverage judgment remains on the parent/strong tier; bounded verifiable work moves to `light`.
- Every `light` assignment names both its **binary verification check** and its **escalation trigger**.

## References

- `references/routing-rubric.md` — Task-to-tier decision table, quality guardrails, and escalation rules.
- `references/tier-mapping-guide.md` — Provider-agnostic mapping notes for Antigravity, Cursor (`pstack-models.mdc`), Claude Code, and Codex.
- Companion skills: `subagent-designer` (authoring tight briefs for smaller models), `workflow-architect` (script-first DAGs), and `context-handoff` (keeping payloads small).

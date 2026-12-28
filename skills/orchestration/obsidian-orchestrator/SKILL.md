---
name: obsidian-orchestrator
description: Coordinate multi-step Obsidian Knowledge Engineering workflows by routing only to the required specialized skills in order with a shared handoff packet and conflict-resolution rules. Use for compound multi-skill Obsidian requests. Do NOT use for simple single-domain tasks where one specialized skill suffices.
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Obsidian Orchestrator

## Mission

Act as the **single lightweight routing entry point** for the 6 specialized Obsidian Knowledge Engineering skills (plus this orchestrator). Pick only the specialized skills needed, execute them in dependency order, pass established findings forward via a shared handoff packet, and stop once the task is complete.

**Do not duplicate specialized skill responsibilities inside the orchestrator.**

## Available Skills

| Skill | Category | Owns |
|---|---|---|
| `obsidian-vault-architect` | `engineering` | Structural governance, folders, naming, routing, L0–L3 design, Global/Project boundaries |
| `obsidian-knowledge-extractor` | `engineering` | Task-to-knowledge capture, durability filtering, provenance |
| `obsidian-context-engineering` | `engineering` | Minimal context retrieval, L0–L3 assembly, Context Brief |
| `obsidian-graph-engine` | `engineering` | Semantic relationships, maps, links, dependency/impact analysis |
| `obsidian-design-system` | `design` | Document layouts, tables, Mermaid, callouts, readability |
| `obsidian-vault-auditor` | `engineering` | Independent audit, severity ranking, post-change verification |

## Routing Matrix

Invoke **only** the skills required for the active scenario:

| Scenario | Ordered Skill Sequence |
|---|---|
| **A — New project / vault** | `vault-architect` → `context-engineering` → `graph-engine` *(if meaningful links exist)* → `design-system` → `vault-auditor` |
| **B — AI task completed** | `knowledge-extractor` → `context-engineering` *(if existing context needed)* → `vault-architect` *(only if structure changes)* → `graph-engine` *(only if edges changed)* → `vault-auditor` *(targeted post-change)* |
| **C — Agent needs context** | `context-engineering` → `graph-engine` *(only if dependency/impact graph needed)* → return **Context Brief** |
| **D — Structural problem** | `vault-auditor` → `vault-architect` → `graph-engine` *(if links/edges change)* → `vault-auditor` *(verify fixes)* |
| **E — Documentation design** | `design-system` → `vault-architect` *(only if organization affected)* → `vault-auditor` *(when appropriate)* |
| **F — Graph maintenance** | `graph-engine` → `context-engineering` *(only if indexes/retrieval paths change)* → `vault-auditor` *(verify)* |
| **G — Mid-chat standing rule / correction** | Fast-path directly to `knowledge-extractor` (update canonical note + 1-line confirmation; skip full orchestration) |
| **H — Pre-action recall** | Fast-path directly to `context-engineering` (<=3 reads from L0 → domain note/ADR before acting) |

For simple single-domain tasks, route directly to **one** skill and skip orchestration overhead.

## Shared Execution Context (Handoff Contract)

Use the canonical compact packet from sibling skill **`context-handoff`** (target ≤25 lines) between invoked skills so no skill rediscovers established facts. Add `vault_path` and `scope` (`global | project`) as context pointers.

## Conflict Resolution Order

If two skills disagree:
1. Bstack safety & core principles (`core/PRINCIPLES.md`, `core/QUALITY-STANDARDS.md`).
2. Explicit user requirements and approvals.
3. Existing vault's documented architecture & conventions.
4. Least destructive solution.
5. Canonical source-of-truth ownership.
6. Surface unresolved conflicts explicitly rather than hiding them.

## Constraints

- Never invoke every skill for every task.
- Never force Bstack's default vault layout onto an existing Obsidian vault—follow `obsidian-vault-architect`'s **Adapt before inventing** rule and map onto the user's existing structure.
- Never force downstream skills to re-read files already inspected and summarized in the handoff packet.
- Never create unnecessary intermediate reports.
- Never bypass authorization gates owned by specialized skills (deletes, bulk renames, cross-vault moves, plugin installs).
- Stop immediately when the task objective and verification complete, emitting 1 micro-trace line (`Obsidian pipeline: <scenario> (<skills run>) — <PASS|ISSUES>`).

## References

- Shared contract & full routing edge cases: sibling skill `obsidian-vault-architect` (structural governance) and source-repo `core/ROUTING.md` (Bstack multi-skill priority rules).

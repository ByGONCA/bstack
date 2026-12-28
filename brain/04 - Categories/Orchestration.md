---
title: Orchestration Category
type: category
category_id: orchestration
status: active
---

# Orchestration

- **Directory**: `skills/orchestration/`
- **Status**: Active (**10 implemented skills**)

## Purpose
Multi-agent coordination, model selection, delegation, parallel execution, and workflow management.

## Scope & Responsibilities
- Task decomposition for subagents.
- Model-to-task selection policies.
- Delegation briefs and verification handoffs.
- Parallel execution and review-panel workflows.

## Boundaries (Out of Scope)
- Single-agent implementation details (→ [[Engineering]]).
- System-level repository conventions (→ [[Core]]).
- Autonomous orchestrator runtime (explicitly out of scope in Foundation; see [[Roadmap]]).

## Examples of Future Capabilities *(planned, not implemented)*
- Automated multi-skill benchmark orchestration (Phase 6).
- Cross-repository release coordination workflows.

## Related Categories
[[Core]] · [[Engineering]] · [[Categories Index]]

## Existing Skills
- `obsidian-orchestrator` — Routes and coordinates the 6 specialized Obsidian Knowledge Engineering skills.
- `obsidian-setup` — Interactive, zero-destruction setup wizard (`/obsidian-setup`) to create a new AI Obsidian vault or safely upgrade an existing one after inspecting, asking targeted questions, and previewing changes.
- `ui-design-orchestrator` — Routes the 4-stage UI design-to-engineering pipeline (`responsive-layout-architect` → `ui-anti-slop` → `ui-alignment-ruler` → `ui-motion-craft`).
- `subagent-designer` — Designs reusable provider-agnostic subagent blueprints, standalone delegation briefs, and audits existing subagents/briefs (optional `poteto-mode` kickoff hook).
- `workflow-architect` — Designs and optimizes lean, verifiable execution DAGs, execution tiers, entry/exit gates, and compact handoffs (complements `poteto-mode` playbooks and `swarm`).
- `context-handoff` — Compresses active state into compact handoff packets and resumes cleanly with targeted drift checks across sessions, workers, and stages.
- `model-routing` — Routes tasks and subagents to the cheapest capability tier (`light`/`standard`/`heavy`/`diverse-panel`) while keeping framing, judgment, and final review on the stronger model.
- `cold-review` — Spawns fresh, zero-context, read-only specialist reviewers (`/cold-review`) to hunt bugs, errors, security flaws, weak tests, and bloat without author bias.
- `worktree-merge-curator` — Inspects parallel Git worktrees, maps overlaps, curates the best work per hunk, and verifies against semantic conflicts (`/merge-worktrees`).
- `ship-guard` — Parent slash-command gate (`/ship-guard` `quick`/`full`) composing merge curation, backend/real verification, `/cold-review`, fix loop, and final verdict.

Track all native skills in [[Skill Registry]].

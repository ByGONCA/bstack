---
title: Orchestration Category
type: category
category_id: orchestration
status: active
---

# Orchestration

- **Directory**: `skills/orchestration/`
- **Status**: Active (**2 implemented skills**)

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
- Subagent brief template workflow.
- Cross-review panel coordination.
- Budget-aware model routing guidelines.

## Related Categories
[[Core]] · [[Engineering]] · [[Categories Index]]

## Existing Skills
- `obsidian-orchestrator` — Routes and coordinates the 6 specialized Obsidian Knowledge Engineering skills.
- `ui-design-orchestrator` — Routes the 4-stage UI design-to-engineering pipeline (`responsive-layout-architect` → `ui-anti-slop` → `ui-alignment-ruler` → `ui-motion-craft`).

Track all native skills in [[Skill Registry]].

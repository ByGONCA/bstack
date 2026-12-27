---
title: Discovery and Dependencies
type: skill-system
status: active
---

# Discovery and Dependencies

Authoritative routing spec: `core/ROUTING.md`.

## How Skills Are Discovered

Host platforms scan their configured flat skill directories at startup and index each skill's YAML frontmatter (`name` and `description`). Because platforms flatten category folders during installation, Bstack enforces **globally unique skill names** across all six categories.

## How Skills Are Activated

- **Implicit matching**: The host agent compares the user's request against each skill's `description`.
- **Explicit invocation**: On platforms that support it (Cursor, Claude Code, Antigravity), users can type `/<skill-name>`.

## Handling Dependencies

- Declare dependencies explicitly in `SKILL.md` (`References`, `Constraints`, or `compatibility`).
- Keep dependency graphs shallow and acyclic.
- Never assume an external skill from [[External Integrations]] is installed without documenting fallback behavior.

## Avoiding Overlapping Responsibilities

- Write narrow, concrete trigger descriptions.
- State explicit **In Scope** and **Out of Scope** boundaries.
- Assign cross-cutting requests a single primary skill and treat secondary skills as bounded reviews.

## Priority Resolution

1. Explicit user instructions.
2. Repository safety rules (`AGENTS.md`, `core/PRINCIPLES.md`).
3. Explicitly invoked primary skill.
4. Narrowest auto-matched specialist skill.
5. General fallback skill.

Related: [[What Is a Skill]] · [[Categories Index]] · [[Quality Standards]]

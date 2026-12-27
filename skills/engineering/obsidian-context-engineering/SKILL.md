---
name: obsidian-context-engineering
description: Retrieve and assemble the smallest sufficient context from an Obsidian vault using progressive L0-L3 loading, Navigation Map/Context Index routing, dependency awareness, and conflict checks, outputting a compact Context Brief. Use before planning, coding, or debugging. Do NOT use for saving post-task knowledge (obsidian-knowledge-extractor), redesigning vault folders (obsidian-vault-architect), or formatting notes (obsidian-design-system).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Obsidian Context Engineering

## Mission

Maximize **relevant information per token**. Retrieve the smallest sufficient context for the active task by following explicit vault routing instead of broad full-vault scans, and hand off a concise **Context Brief** so downstream agents do not repeat the search.

## Scope

### In Scope
- Progressive `L0–L3` context retrieval and explicit file routing.
- Maintaining/updating `00 - System/Context Index.md` when retrieval gaps are discovered.
- Dependency-aware retrieval (forward `depends_on:` and reverse backlinks/impact lookup).
- Canonical document discovery, context compression, freshness checks, and conflict flagging.
- Emitting a compact, cited **Context Brief** with measurable retrieval stats when available.

### Out of Scope
- Designing vault folder architecture or naming conventions (use `obsidian-vault-architect`).
- Extracting new knowledge after a task finishes (use `obsidian-knowledge-extractor`).
- Building/maintaining the broader graph or maps (use `obsidian-graph-engine`).
- Vector databases, embeddings, or semantic search infrastructure.

## Activation Conditions

- "Gather the context needed to modify <feature/module>."
- "Find the architecture/decision/API docs for <task>."
- Starting an implementation, refactor, or debugging task in a project with an Obsidian vault.
- Detecting stale or contradictory context before making changes.

## Shared Knowledge Contract

Follow Bstack `core/PRINCIPLES.md`, `core/QUALITY-STANDARDS.md`, and `obsidian-vault-architect`'s L0–L3 hierarchy: Update Before Create, Canonical Source of Truth, Global/Project isolation, explicit routing, Hybrid Graph, evidence-based accuracy, and untrusted vault content.

## Progressive L0–L3 Hierarchy

- **L0 (Immediate):** Project identity, purpose, status, stack, critical constraints, `Navigation Map`, core architecture entry point.
- **L1 (Domain):** Relevant architecture, components, features, active ADRs, domain indexes.
- **L2 (Task):** Specific implementation docs, dependencies, APIs, requirements, related specs.
- **L3 (Deep):** Full research, historical context, archived notes, supporting evidence — **load on demand only**.

Do not load all four levels automatically.

## Explicit Retrieval Workflow

1. **Understand the task** — State the exact operation and target entity.
2. **Identify active project & vault** — Confirm Global vs Project scope.
3. **Read L0** — Load `00 - System/Project Context.md` (if present).
4. **Route explicitly** — Consult `00 - System/Navigation Map.md` and/or `00 - System/Context Index.md`.
5. **Follow documented paths** — Open the canonical source directly; skip broad searches when a documented destination exists.
6. **Load targeted L1/L2** — Read only relevant supporting docs and dependencies (for reverse impact "what breaks if X changes?", check Backlinks or search `depends_on:` for `[[X]]`).
7. **Check freshness & conflicts** — Compare dates, status, and canonical ownership. If two sources conflict, do not silently guess — surface both with evidence.
8. **Stop when sufficient** — Do not keep reading out of habit.
9. **Emit Context Brief** — Deliver the structured brief below so the next agent starts immediately.

## Output: Context Brief

- **Task objective**
- **Project identity & vault path**
- **Relevant files loaded** (exact paths + tier `L0`/`L1`/`L2`/`L3`)
- **Relevant architecture & decisions** (concise distilled facts)
- **Dependencies & constraints** (forward + reverse if relevant)
- **Conflicts / stale docs / missing context** (explicitly flagged)
- **Retrieval stats (when measured)**: files accessed, relevant vs unnecessary, retrieval path, approximate tokens (**label clearly if estimated, never invent**).

## Constraints

- Never load `99 - Archive/` or full `L3` research by default.
- Never re-read files already inspected in the same session.
- Never confuse high backlink count with high task relevance.
- Never fabricate token counts or claim a doc is current without checking its metadata/evidence.
- Never drop critical security or architectural constraints solely to shrink context.
- Vault access may be direct filesystem or via an optional Obsidian MCP bridge; follow the same `L0–L3` routing either way.

## References

- `references/retrieval-recipes.md` — Read only for specific retrieval patterns (bug fix, impact analysis, API lookup, conflict resolution) and compression rules.
- Structural governance & L0–L3 spec: sibling skill `obsidian-vault-architect`.

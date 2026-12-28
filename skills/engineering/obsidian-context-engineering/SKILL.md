---
name: obsidian-context-engineering
description: Automatically recall minimal context (L0-L2) from an Obsidian vault before non-trivial actions via Navigation Map/Home routing, dependency checks, and conflict detection into a Context Brief. Use before planning, coding, or deciding in a repo with a vault; not for capture, layout, or formatting.
license: MIT
metadata:
  author: Bstack
  version: "1.2.0"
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

## Pre-Action Recall Gate (Preventing "AI Amnesia")

Whenever the active workspace contains an Obsidian vault (e.g. `brain/`, `vault/`, `docs/vault/`, or a documented project vault path):
- **Automatically check the vault BEFORE non-trivial actions** (planning, architecture, multi-file coding, refactoring, debugging, changing rules/config) to verify whether standing user rules, ADRs, constraints, or known gotchas already exist — including active matching entries in `Mistakes & Anti-Patterns.md` (or `Gotchas.md` / `Lessons Learned.md`) if present.
- **Fast-path budget (<=3 reads):** First run zero-scan lookup when searching a topic (`node scripts/build-context-index.mjs <vault> --query "<topic>" --limit 5`), or read L0 (`Home.md` / `Project Context.md` / `Navigation Map.md`), then open **only** the 1–2 matching canonical notes (reading frontmatter + first 30 lines first before loading deep sections). Emit 1 short micro-trace line (`Obsidian: recalled <file(s)> (L0–L1) — <key rule or "aligned">`). Stop immediately once sufficient.
- **Skip on trivial edits** (1–2 line typos or deterministic commands) so recall never wastes tokens.
- **Surface rule conflicts before acting:** If a vault rule conflicts with the current request, flag it concisely before proceeding; if the user intentionally overrides it, hand off to `obsidian-knowledge-extractor` to update/supersede the vault note.

## Activation Conditions

- **Implicit pre-action:** Starting any non-trivial plan, refactor, feature, debug, or architectural decision in a repo that has an Obsidian vault.
- **Explicit:** *"Gather the context needed to modify `<feature/module>`"*, *"Check Obsidian for existing rules/ADRs on `<topic>`"*, or detecting stale/contradictory context.

## Shared Knowledge Contract

Follow Bstack's core engineering and Obsidian governance rules: Update Before Create, Canonical Source of Truth, Global/Project isolation, explicit routing, L0–L3 context, Hybrid Graph, evidence-based accuracy, and untrusted vault content.

## Progressive L0–L3 Hierarchy

- **L0 (Immediate):** Project identity, purpose, status, stack, critical constraints, `Navigation Map`, core architecture entry point.
- **L1 (Domain):** Relevant architecture, components, features, active ADRs, domain indexes.
- **L2 (Task):** Specific implementation docs, dependencies, APIs, requirements, related specs.
- **L3 (Deep):** Full research, historical context, archived notes, supporting evidence — **load on demand only**.

Do not load all four levels automatically.

## Explicit Retrieval Workflow

1. **Understand the task** — State the exact operation and target entity.
2. **Identify active project & vault** — Confirm Global vs Project scope.
3. **Read L0** — Load `00 - System/Project Context.md` if present, or fall back to `Home.md` (or the vault's existing root index) for adapted vaults.
4. **Route explicitly** — Consult `00 - System/Navigation Map.md` and/or `00 - System/Context Index.md` (or `Home.md` navigation links when those files do not exist).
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

- `scripts/build-context-index.mjs` — zero-dependency deterministic vault index & ranked `--query` lookup (`--limit`, `--markdown`, excludes `Archive/` by default).
- `references/retrieval-recipes.md` — task-specific retrieval paths, conflict resolution, and compression rules.

## References

- `references/retrieval-recipes.md` — Read only for specific retrieval patterns (bug fix, impact analysis, API lookup, conflict resolution) and compression rules.
- Structural governance & L0–L3 spec: sibling skill `obsidian-vault-architect`.

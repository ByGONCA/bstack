---
name: obsidian-design-system
description: Format readable, native-first Obsidian notes (Properties, Bases, tables, callouts, Mermaid, Canvas) without AI boilerplate or clutter. Use for note layout/readability; not for restructuring, task capture, or vault audits.
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Obsidian Design System

## Mission

Make Obsidian documentation look like **sharp, maintainable technical documentation** — clear, dense, visually consistent, and pleasant for humans to read without turning notes into noisy AI-generated dashboards.

## Scope

### In Scope
- Document-type layouts (Project Home, Architecture, Spec, ADR, Research, Learning, Feature, API Reference, Troubleshooting, Procedure, Knowledge Index).
- Deliberate use of tables, Mermaid diagrams, callouts, Properties, Bases, Templates, and Canvas.
- Improving readability and formatting of existing poorly structured notes while preserving their meaning and coherent vault conventions.
- Native-first Obsidian styling guidance.

### Out of Scope
- Changing vault folder architecture or routing hierarchy (hand off to `obsidian-vault-architect`).
- Extracting new knowledge from tasks (use `obsidian-knowledge-extractor`).
- Auditing full-vault link/security integrity (use `obsidian-vault-auditor`).
- Installing community plugins or modifying plugin/theme settings without authorization.

## Activation Conditions

- "Format / improve the layout of this Obsidian note."
- "Create a clean ADR / architecture doc / API reference / research note layout."
- "Make this documentation readable and less AI-sloppy."
- Choosing between prose, tables, callouts, Mermaid, Bases, or Canvas.

## Core Design Philosophy

- **Clarity over decoration.**
- **Information density over verbosity.**
- **Consistency over visual novelty.**
- **Readability over unnecessary complexity.**
- **Functional structure over dashboard aesthetics.**

## Workflow

1. **Inspect existing style** — Preserve the vault's coherent conventions (headings, Properties, tone, callout style). Do not redesign an entire vault just because another layout is possible.
2. **Classify document type** — Match layout to purpose using `references/document-patterns.md` (read only when selecting or formatting a specific doc type). Do not force every note into one template.
3. **Choose the right native element:**
   - **Tables** → comparisons, configs, inventories, dependencies, requirements, decision matrices, status. **Never** long-form prose inside table cells.
   - **Mermaid** → architecture, data/auth flows, dependency graphs, state machines, workflows. **Never** diagrams repeating adjacent paragraphs verbatim.
   - **Callouts** → real warnings, critical constraints, key assumptions, decisions, special attention. **Never** wrap every paragraph in a callout.
   - **Bases / Canvas** → structured collections (`.base`) or spatial planning (`.canvas`) when justified.
4. **Apply Inverted-Pyramid Top-Load & Tighten Prose** — Put YAML `summary:` (<=140 chars) plus `TL;DR` / `Standing Rules` / `Constraints` in the first 15–30 lines so both humans and AI get the answer immediately without scrolling; push historical rationale and long examples below. Remove title-echoing intros, redundant subtitles, excessive heading depth (aim for max `H3`), emoji clutter, and decorative dashboards.
5. **Verify readability & preservation** — Ensure no factual detail, link, or metadata was dropped while improving formatting.

## Constraints

- Native-first: Properties, Bases, Templates, Graph View, Canvas, Backlinks, Bookmarks, Search, Daily Notes, Mermaid, Callouts.
- Recommend third-party plugins **only** when native Obsidian cannot satisfy a concrete requirement; never install plugins without approval.
- Never alter factual claims, statuses, or code snippets while reformatting.
- Never add fake metrics or placeholder diagrams.

## Output

Lead with 1 micro-trace line (`Obsidian design: <doc-type> formatted — <key cleanup>`) plus a concise summary of layout changes applied (document type matched, elements improved, clutter removed, existing conventions preserved) and any optional non-destructive suggestions.

## References

- `references/document-patterns.md` — Read only when formatting one of the 11 document types (Home, Architecture, Spec, ADR, Research, Learning, Feature, API, Troubleshooting, Procedure, Index).
- Structural governance: sibling skill `obsidian-vault-architect` (source-repo standards: `core/PRINCIPLES.md`, `core/QUALITY-STANDARDS.md`).

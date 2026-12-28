# Context Engineering & Hybrid Graph Architecture

## 1. Progressive Context Tiers (L0–L3)

Design vaults so AI agents load **minimum necessary context** with **maximum relevant signal**. Never instruct agents to "explore the vault until you understand it."

| Tier | Name | Contains | Load When |
|---|---|---|---|
| **L0** | Immediate Context | Project identity, purpose, status, stack, key constraints, links to `Navigation Map` and main architecture entry point | Start of every session (keep compact) |
| **L1** | Domain Context | Architecture overview, core components, features, active ADRs, domain indexes | Only for domains touched by the task |
| **L2** | Task Context | Specific implementation docs, APIs, dependencies, technical requirements, related decisions | Only what the active change requires |
| **L3** | Deep Knowledge | Full research, historical logs, supporting evidence, detailed specs, archived ADRs | On demand only |

### Explicit Retrieval Recipe Example

```text
Task: Modify authentication refresh logic.
1. Read `00 - System/Project Context.md` (L0).
2. Open `00 - System/Navigation Map.md` (L0 -> L1).
3. Navigate to `02 - Architecture/Authentication.md` (L1).
4. Read `04 - Engineering/Authentication/Refresh Tokens.md` (L2).
5. Read linked ADRs in `05 - Decisions/Index.md` (L2).
6. Load L3 research/history only if a constraint or trade-off is unclear.
```

### Token Efficiency Rules
- **Frontmatter `summary:` (1 sentence, <=140 chars)**: Give every canonical note a crisp `summary:` (plus `type`, `status`, `updated`, `tags`) so indexers (`build-context-index.mjs`) and agents know *what the note says* without reading its body.
- **Inverted-Pyramid Top-Load**: Put `TL;DR`, `Standing Rules`, `Key Decisions`, and `Constraints` in the **first 15–30 lines**; put history, rationale, and deep examples below the fold (`L2`/`L3`). Reading lines 1–30 should answer 80% of lookups.
- **Hard L0 Cap (`<=200` lines)**: Keep `Home.md` / `Project Context.md` / `Navigation Map.md` compact so agents never suffer rules bloat.
- Route directly via `Navigation Map` and `Context Index` (or `build-context-index.mjs --query`) instead of full-vault scans.
- Keep one canonical source per subject; link instead of duplicating.
- Exclude historical/archived context (`99 - Archive/`) from default retrieval paths.
- Never omit load-bearing constraints, security boundaries, or decisions solely to save tokens.

## 2. Hybrid Graphify Architecture

Derive both graph views from **canonical notes** — never maintain a second competing source of truth or introduce a graph database in this skill.

### 2.1 Human Graph (Native Obsidian)
- Inline `[[wikilinks]]` for readable narrative connections.
- Backlinks and Local Graph for inspecting immediate neighbors.
- Graph View for spotting clusters, hubs, and orphans.
- Domain Maps of Content (`09 - Maps/` or `07 - Maps/`) when they clarify cross-domain relationships.
- Mermaid diagrams for architecture, dependencies, and workflows that are clearer visually than in prose.
- Canvas (`.canvas`) only when spatial grouping materially improves planning or onboarding.

### 2.2 Machine Graph (Structured Metadata)
Use explicit semantic YAML relationship fields with quoted wikilinks:

```yaml
related:
  - "[[Session Management]]"
depends_on:
  - "[[Token Service]]"
implements:
  - "[[ADR-0004 - Authentication Strategy]]"
part_of:
  - "[[Authentication]]"
decided_by:
  - "[[ADR-0004 - Authentication Strategy]]"
supersedes: []
```

| Relationship | Meaning | Question It Answers |
|---|---|---|
| `related` | Meaningful conceptual peer (use sparingly) | Which other domains relate to this? |
| `depends_on` | Requires or relies on target | What breaks or must be checked if target changes? |
| `implements` | Realizes a spec, requirement, or ADR | Which decision shaped this implementation? |
| `part_of` | Belongs to a larger subsystem/feature | Where is the canonical parent entity? |
| `decided_by` | Governed by a specific ADR | Why is it built this way? |
| `supersedes` | Replaces an older note/decision | Which prior document is now outdated? |

### 2.3 Questions the Graph Must Answer
1. Which components depend on this component? *(Forward `depends_on:` answers what a note needs; for reverse impact — "what breaks if X changes?" — check Obsidian Backlinks or search `depends_on:` for `[[X]]`, because `Context Index.md` alone only tracks forward dependencies.)*
2. Which decisions influenced this implementation?
3. Which features use this module?
4. Which documents become outdated if this architecture changes?
5. Where is the canonical documentation for this entity?
6. Which other knowledge domains are related?

### 2.4 Graph Indexes & Diagrams
Create graph indexes only when useful:
- `System Map.md` — High-level domain connections.
- `Component Map.md` — Runtime/module dependencies.
- `Feature Map.md` — Product feature ↔ technical component links.
- `Decision Map.md` — ADR lineage (`supersedes` / `decided_by`).

Do not generate diagrams that merely repeat adjacent text.

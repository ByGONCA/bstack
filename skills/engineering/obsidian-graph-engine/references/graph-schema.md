# Graph Schema & Map Patterns Reference

Read only when authoring typed YAML edges, Mermaid maps, or `.canvas` JSON boards.

## 1. Typed Relationship Semantics

| Property | Direction / Meaning | When to Use |
|---|---|---|
| `part_of` | Child → Parent subsystem | `Refresh Tokens` → `Authentication` |
| `depends_on` | Consumer → Required component | `Orders API` → `Token Service` |
| `implements` | Code/Spec → Decision or requirement | `Token Service` → `ADR-0004` |
| `decided_by` | Architecture → Governing ADR | `Authentication` → `ADR-0004` |
| `supersedes` | Newer note → Replaced note | `ADR-0009` → `ADR-0002` |
| `related` | Meaningful peer (use sparingly) | `Caching` → `Rate Limiting` |

Always quote wikilinks inside YAML lists: `depends_on: ["[[Token Service]]"]` (or multi-line block list).

## 2. Supported Entity Types (Use Lightly)

`hub`, `index`, `project`, `architecture`, `component`, `module`, `feature`, `api`, `engineering`, `adr`, `decision`, `concept`, `tool`, `research`, `procedure`, `learning`.

Do not force ordinary notes into complex ontologies when `type` adds no retrieval value. Prefer `adr` for formal Architecture Decision Records so `.base` and `graph.json` filters match consistently.

## 3. Graph Maps (Create Only When Useful)

- **System Map** — High-level domain boundaries & flows.
- **Component Map** — Runtime `depends_on` graph (flags high-fan-in hubs).
- **Feature Map** — Feature ↔ module/API traceability.
- **Decision Map** — ADR `supersedes` / `decided_by` lineage.
- **Knowledge Domain Map** — Cross-domain Global ↔ Project references (respect isolation).

## 4. Minimal `.canvas` JSON Schema

Use `.canvas` JSON only when spatial grouping materially improves comprehension:

```json
{
  "nodes": [
    { "id": "grp-auth", "type": "group", "x": 0, "y": 0, "width": 480, "height": 240, "label": "Auth", "color": "4" },
    { "id": "n-auth", "type": "file", "file": "02 - Architecture/Authentication.md", "x": 30, "y": 50, "width": 200, "height": 100, "color": "1" },
    { "id": "n-adr", "type": "file", "file": "05 - Decisions/ADR-0004 - Auth Strategy.md", "x": 260, "y": 50, "width": 190, "height": 100, "color": "3" }
  ],
  "edges": [
    { "id": "e-1", "fromNode": "n-auth", "fromSide": "right", "toNode": "n-adr", "toSide": "left", "label": "decided_by" }
  ]
}
```

Verify every `id` is unique, every `fromNode`/`toNode` exists, and every `"file"` path exists relative to vault root.

## 5. Graph View Color Groups (`.obsidian/graph.json` Recipe)

Never silently overwrite an existing `graph.json`. Share this snippet or merge `colorGroups` with approval:

```json
{
  "showArrow": true,
  "colorGroups": [
    { "query": "[type:hub] OR [type:index]", "color": { "a": 1, "rgb": 15759394 } },
    { "query": "[type:architecture]", "color": { "a": 1, "rgb": 3899894 } },
    { "query": "[type:adr]", "color": { "a": 1, "rgb": 16164622 } },
    { "query": "[type:engineering]", "color": { "a": 1, "rgb": 5221622 } },
    { "query": "[type:research]", "color": { "a": 1, "rgb": 9069802 } }
  ]
}
```

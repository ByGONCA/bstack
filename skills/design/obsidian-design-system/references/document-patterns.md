# Obsidian Document Patterns Reference

Read only when formatting or reviewing a specific document type. Adapt to existing coherent vault conventions.

| Document Type | Core Layout | Best Native Elements | Avoid |
|---|---|---|---|
| **Project Home** | Identity → Status table → Quick nav → Key decisions | Table, wikilinks | Giant decorative dashboards, emoji spam |
| **Architecture** | Purpose → System diagram → Components & boundaries → Information Locations table → Source of Truth | Mermaid, table, selective warning callout | Repeating diagram prose verbatim |
| **Technical Spec** | Goal → Requirements → Interfaces → Constraints → Edge cases → Open questions | Tables, checklists, `> [!question]` | Ambiguous prose paragraphs |
| **ADR** | Status metadata → Context → Problem → Options → Decision → Consequences | Compact comparison table, ISO date | Rewriting history (supersede instead) |
| **Research Note** | Verdict/TL;DR → Findings with sources → Trade-offs → Open questions | `> [!abstract]`, footnotes, comparison table | Unattributed claims |
| **Learning Note** | Concept in own words → Minimal example → When to apply / pitfalls → Related links | Concise code block, wikilinks | Copy-pasted textbook walls |
| **Feature Doc** | User outcome → Scope/non-goals → Flow → Key files → Tests/status | Mermaid flow, table | Mixing unrelated implementation trivia |
| **API Reference** | Endpoint table → Request/response shape → Errors → Auth constraint | Code blocks, compact param table | Prose inside table cells |
| **Troubleshooting** | Symptom → Cause → Diagnostic check → Fix → Prevention | Numbered steps, `> [!warning]` | Unverified guesses as fixes |
| **Operational Procedure** | Preconditions → Ordered commands → Rollback → Verification | Code blocks, task checkboxes | Missing rollback on risky steps |
| **Knowledge Index** | Scope (1 line) → Grouped table (`Destination \| Contains \| Load Tier`) | Table, wikilinks | Bare link lists with no descriptions |

## Quick Restraint Checklist
- Heading depth stays shallow (`H1` → `H2` → `H3`).
- Every table cell is scannable (phrases, not paragraphs).
- Callouts highlight exceptions, not ordinary body text.
- No intro sentence that simply repeats the heading.

## Native Obsidian Base (`.base`) Recipe

Use native Obsidian Bases (1.9+) instead of requiring Dataview for structured collections:

```yaml
filters:
  and:
    - status != "archived"
views:
  - type: table
    name: Active Architecture & ADRs
    filters:
      or:
        - type == "architecture"
        - type == "adr"
    order:
      - file.name
      - type
      - status
      - updated
```

Embed inside a hub or index note with `![[Index.base]]`.

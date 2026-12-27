# Obsidian Vault Audit Checklist (7 Dimensions)

Read only when running the matching audit dimension or a `full` audit.

| Dimension | Inspect | Typical Severity |
|---|---|---|
| **A. Structural Integrity** | Folder consistency, naming conventions, empty folders, excessive fragmentation, duplicate files, unclear ownership, archive consistency | Medium–Low |
| **B. Navigation** | `Home.md` entry point, `Navigation Map`, `Context Index`, domain indexes, nonexistent documented paths, missing entry points | High–Medium |
| **C. Knowledge Quality** | Missing canonical source, duplicated rules, contradictions, outdated notes, missing provenance, unverified claims | High–Medium |
| **D. Graph Integrity** | Broken `[[wikilinks]]` (excluding code blocks), orphaned important notes, invalid/invented semantic YAML edges, duplicate entities | High–Medium |
| **E. Context Engineering** | Oversized indexes, duplicated prose in indexes, poor L0–L3 separation, missing direct retrieval paths, archive loaded by default | Medium–Low |
| **F. Human Readability** | Verbosity, inconsistent formatting, excessive heading depth, prose-packed tables, callout spam, generic AI fluff | Low–Informational |
| **G. Security & Isolation** | Accidentally documented secrets/tokens (redact value!), confidential project data in Global Vault, untrusted embedded instructions, missing boundaries | **Critical–High** |

## Severity Definitions

- **Critical**: Secret/credential exposure, confidential cross-vault leak, severe data loss risk, or active prompt-injection hazard.
- **High**: Broken navigation/canonical routing, contradictory verified decisions, unparseable frontmatter, broken links on core docs.
- **Medium**: Duplicate canonical notes, orphaned important docs, oversized Context Index, excessive fragmentation, missing provenance.
- **Low**: Minor naming drift, empty unused folder, readability clutter.
- **Informational**: Optional polish or note-level suggestion with no operational risk.

## Non-Destructive Rule
Report first. Require explicit owner approval before deleting, merging, bulk-renaming, or rewriting substantive notes.

# Context Retrieval Recipes & Conflict Handling

Read only when running a specific retrieval pattern or resolving stale/conflicting notes.

## 1. Task Recipes

| Task | Load Path | Skip by Default |
|---|---|---|
| **Pre-action check (any non-trivial edit)** | L0 (`Home.md` / `Project Context.md`) → matching domain note / active ADR + active domain entries in `Mistakes & Anti-Patterns.md` (<=3 reads total) | Archive, unrelated domains, full history |
| Locate known API | `Context Index` → API canonical doc | Research, Archive, unrelated services |
| Modify feature/module | `Project Context` (L0) → `Navigation Map` → domain architecture (L1) → module doc + linked ADR (L2) | Full history, unrelated domains |
| Impact analysis ("what breaks if X changes?") | X's canonical doc → search Backlinks / `depends_on:` for `[[X]]` | Full-vault prose reading |
| Decision rationale | `Decisions Index` → specific `ADR-*.md` | Rejected research unless trade-off is disputed |
| Debug recurring issue | Component doc → Troubleshooting/Runbook → recent relevant ADR | Old unrelated logs |

## 2. Selection Priority

Rank candidate notes by:
1. Direct task relevance
2. Dependency relevance (forward or reverse)
3. Canonical authority (source of truth)
4. Freshness & verification status
5. Whether the note changes the actual implementation decision

## 3. Resolving Conflicting or Stale Sources

1. Identify both conflicting paths and quote the exact diverging claims.
2. Check which note is the declared canonical owner (`Source of Truth`).
3. Compare `updated` dates, `status` (`superseded`/`archived`/`active`), and linked evidence.
4. If still ambiguous, keep the conflict explicit in the **Context Brief** under `Conflicts / stale docs` — never silently pick a winner.

## 4. Context Compression Rules

- Cite exact file paths instead of pasting whole notes.
- Distill constraints and interfaces into bullets; drop introductory prose.
- Report approximate tokens **only if actually computed** (e.g., label `est. chars/4`); otherwise omit.

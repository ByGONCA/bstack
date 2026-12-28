# Merge & Conflict Curation Rubric

Use this rubric when two or more worktrees touch the same file, module, or contract.

## Selection Priority (Top Wins)
1. **Correctness & real proof** — passes real tests/repro checks without fragile hacks or skipped invariants.
2. **Simplicity & minimal blast radius** — smallest coherent diff; no speculative wrappers or unrelated churn.
3. **Boundary & type safety** — validates external inputs cleanly and avoids duplicated source-of-truth logic.
4. **Compatibility with `main`** — matches existing repo conventions, names, and contracts.

## Semantic Conflict Traps (Git Won't Flag These!)
Check these explicitly during post-merge `/cold-review`:
- Worktree A renamed or changed a function signature while Worktree B added a new caller using the old shape.
- Both worktrees added separate helpers/configs solving the same thing (silent duplication).
- Worktree A updated a test expectation while Worktree B changed behavior underneath.
- Combined schema/migration/env changes break startup order or duplicate column/route names.
- Shared count assertions or registries drifted out of sync after both branches added items.

## Integration Summary Template

```markdown
## Worktree Integration Summary
- **Target**: `<main | integration branch>`
- **Candidates inspected**: `<worktree:branch (clean/dirty)>`

| Area / File | Worktrees Touching | Decision | Reason |
|---|---|---|---|
| `<path>` | A, B | Combined (A's validation + B's test) | Best correctness + coverage |
| `<path>` | A | Kept A | Disjoint, tests pass |
| `<path>` | B | Deferred (`BLOCKED`) | Conflicts with X; needs owner call |

- **Post-merge checks**: `<commands + PASS/FAIL>`
- **Cold review on overlaps**: `<PASS | ISSUES | UNVERIFIED>`
- **Cleanup status**: `Awaiting confirmation` (list exact worktrees safe to remove)
```

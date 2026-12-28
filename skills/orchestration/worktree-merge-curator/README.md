# worktree-merge-curator

Slash-command skill (`/merge-worktrees`) for inspecting parallel Git worktrees, mapping overlapping file changes, curating the best work per slice/hunk, integrating cleanly without blind `ours`/`theirs` overwrites, verifying against semantic conflicts, and keeping worktree cleanup approval-gated.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-worktree-merge-curator-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`).

## Files
- `SKILL.md` — Safety gate, inventory, overlap map, curation, integration, post-merge gate, and cleanup rule.
- `references/merge-conflict-rubric.md` — Selection priority, semantic conflict traps, and integration summary template.

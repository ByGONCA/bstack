---
name: worktree-merge-curator
description: Inspect parallel Git worktrees, map overlapping edits, curate the best changes per slice/hunk, merge cleanly, verify semantic conflicts, and clean up only after approval. Use on /merge-worktrees or when combining multiple worktrees into main.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Worktree Merge Curator (`/merge-worktrees`)

## Mission

Turn messy parallel work across multiple Git **worktrees** (or branches) into **one clean, verified integration** on `main` (or an integration branch)—keeping the strongest parts of each worktree without losing changes or blindly picking "ours/theirs".

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - Discovering all active worktrees and branches (`git worktree list`, status, diff stats).
  - Mapping exact file/function overlaps across worktrees before touching `main`.
  - Selecting the best implementation per slice/hunk using an objective rubric (`references/merge-conflict-rubric.md`).
  - Integrating safely onto a clean branch (or `main` once confirmed), resolving conflicts thoughtfully, running verification + `/cold-review` on conflicted areas.
- **Out of scope**:
  - Deleting worktrees, force-pushing, or running `git reset --hard` / `git checkout -- .` on dirty worktrees without explicit user approval.
  - Implementing unrelated new features during merge resolution.

## Safety Gate (Always Check First)

- Record `git status --short` and `git branch --show-current` in `main` and every candidate worktree before merging.
- Never discard uncommitted edits in any worktree. If a worktree is dirty, pause and list those files before proceeding.
- Prefer creating a temporary integration branch (e.g., `integrate/<date>-worktrees`) if `main` has risky overlaps, so rollback is instant.

## Curation Procedure

### 1. Inventory All Candidate Worktrees
Inspect each worktree read-only:
- `git worktree list`
- For each candidate branch `<wt-branch>`: `git diff --stat main...<wt-branch>` and `git log --oneline main..<wt-branch>`
- Summarize in a small table: Worktree | Branch | Dirty? | Files changed | Core intent | Tests status.

### 2. Build the Overlap Map
Identify every file (and symbol/area) touched by **2 or more** worktrees:
- **Disjoint files** (touched by 1 worktree only) → safe candidates for clean merge/cherry-pick.
- **Overlapping files** (touched by 2+ worktrees) → flag as `CONFLICT-RISK` and inspect diffs side by side before deciding.

### 3. Curate the Best Work Per Slice
Apply `references/merge-conflict-rubric.md` to every slice (especially overlapping ones):
- Prefer **correctness + verified tests → minimal/simplest code → fewest side effects → cleaner boundaries**.
- Combine complementary changes hunk-by-hunk rather than blindly discarding an entire branch.
- When two worktrees solve the **same** problem differently and neither is clearly superior, pause and ask the user with a concise 2-option comparison (pros, cons, risk).

### 4. Integrate Carefully
- Integrate disjoint/uncontested slices first, then overlapping slices.
- Keep commits/merges coherent and inspectable; never squash away context needed to debug a regression until verification passes.
- Do not mix unrelated formatting sweeps into conflict resolution.

### 5. Mandatory Post-Merge Gate
After integration:
1. Run the repository's real build, validator, and test suite.
2. Run `/backend-verify` if any integrated slice touched API, DB, server, or worker logic.
3. Run `/cold-review` **specifically on the merged diff / previously overlapping files** to catch subtle semantic conflicts that Git does not flag as text conflicts (e.g., duplicate logic, stale imports, broken invariants across two branches).

### 6. Cleanup (Approval Required)
- Only **after** verification passes and the user confirms, remove integrated worktrees (`git worktree remove <path>`) and prune stale refs (`git worktree prune`).
- Never remove a worktree that still holds unmerged changes or failed checks.

## Optional `poteto-mode` Harmony

Works standalone on any provider. When `poteto-mode` is active, it pairs naturally with `arena` (when worktrees were competing prototypes) and pauses before irreversible branch/worktree deletion per Autonomy rules.

## Constraints

- Never auto-resolve conflicts blindly with `-X ours` or `-X theirs` on overlapping logic.
- Never delete worktrees, branches, or uncommitted edits without explicit owner confirmation.
- Never claim an integration is "clean" solely because Git reported zero text conflicts—semantic conflicts require tests + `/cold-review`.

## Completion Criteria

- Lead with 1 micro-trace line: `Merge curator: <N> worktrees, <N> overlaps resolved — verify <PASS|ISSUES>`.
- Worktree inventory and overlap map produced.
- Decision rationale recorded for every overlapping file/slice (kept, combined, or deferred).
- Real post-merge verification executed (tests/build + `/cold-review` on overlaps, `/backend-verify` if backend changed).
- Clear cleanup proposal awaiting confirmation (or verified cleanup if user explicitly approved).

## References

- `references/merge-conflict-rubric.md` — Objective hunk selection rubric, semantic conflict traps, and integration report template.
- Companion skills: `cold-review` (post-merge semantic bug hunt), `backend-verify` (backend proof after merge), `ship-guard` (parent release gate).

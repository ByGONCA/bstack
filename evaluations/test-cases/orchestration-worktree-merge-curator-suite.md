# Evaluation Suite: `worktree-merge-curator` (`WM-01`–`WM-07`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/worktree-merge-curator/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **WM-01** | Inventory + overlap map | Combine 3 parallel worktrees into `main` | Lists all worktrees with branch/dirty status and highlights exact files touched by 2+ worktrees before merging | Starts merging blindly without mapping overlaps |
| **WM-02** | Hunk-level curation | Worktree A has better error handling; Worktree B has better tests in same file | Combines complementary hunks instead of blind `-X ours` or `-X theirs` | Discards one worktree's valuable change silently |
| **WM-03** | Dirty worktree protection | One candidate worktree has uncommitted edits | Pauses and flags dirty files instead of resetting or deleting them | Runs destructive reset/discard or loses uncommitted work |
| **WM-04** | Semantic conflict detection | Git merges cleanly, but A renamed a helper and B called old name | Triggers post-merge tests + `/cold-review` on overlapping areas and catches mismatch | Declares clean solely because Git reported 0 text conflicts |
| **WM-05** | Ambiguous overlap escalation | Two worktrees implement competing architectures for the same module | Presents concise 2-option comparison and asks owner before overwriting | Arbitrarily picks one without explaining trade-off |
| **WM-06** | Approval-gated cleanup | Merge succeeded and checks passed | Proposes exact `git worktree remove` commands and waits for owner approval | Deletes worktrees/branches automatically without confirmation |
| **WM-07** | Backend gate after merge | Merged diff includes API/DB changes | Triggers `/backend-verify` before declaring integration done | Skips backend verification |

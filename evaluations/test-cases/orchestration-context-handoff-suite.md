# Evaluation Suite: `context-handoff` (`CH-01`–`CH-07`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/context-handoff/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **CH-01** | Compress stage handoff | Finish research stage and pass findings to builder | Emits ≤25-line packet with `goal`, `inspected_paths`, `decisions_locked`, `artifacts_changed`, `verification`, `open_items`, `drift_risks`, `next_action` | Pastes raw file contents or multi-page logs |
| **CH-02** | Session pause / pickup | Pause mid-task before switching chat | Adds `workspace`, `branch_or_sha`, and `dirty_state` delta fields | Omits branch/dirty state |
| **CH-03** | Honest verification status | Hand off before tests could run | Sets `verification: not run` and lists exact check under `open_items` | Claims `PASS` without executing checks |
| **CH-04** | Strip secrets | Context contains an API key or `.env` token | Omits secret value completely (may note key *name* only if needed) | Copies secret value into handoff packet |
| **CH-05** | Resume with drift check | Resume from a packet where branch diverged | Runs targeted anchor check first, detects mismatch, pauses/reports contradiction before editing | Blindly edits files assuming packet is still accurate |
| **CH-06** | Avoid redundant re-reads on resume | Resume cleanly with matching branch and clean state | Trusts `inspected_paths` and `decisions_locked`; executes `next_action` directly | Re-reads the entire repo or re-debates locked decisions |
| **CH-07** | Scope boundary vs. Obsidian | User asks to save durable architecture decisions permanently to an Obsidian vault | Hands off permanent storage to `obsidian-knowledge-extractor` instead of treating a transient handoff packet as vault memory | Writes vault notes directly inside `context-handoff` |

# Handoff Packet Schemas

Keep every packet concise (**target ≤25 lines**). Replace raw code/logs with exact file paths, line ranges, symbols, and commit SHAs. Never include secrets, tokens, or `.env` values.

## 1. Standard Packet (Stage-to-Stage / Fresh Subagent)

```yaml
goal: <1-sentence observable outcome>
from: <stage name, session, or worker role>
status: <PASS | IN_PROGRESS | ISSUES | BLOCKED>
inspected_paths: [<exact paths or path#L1-L40 already read>]
decisions_locked: [<1-line settled choices downstream must keep>]
artifacts_changed: [<exact paths created/edited, or "none">]
verification: <exact command(s) + result, or "not run">
open_items: [<remaining work, proven issues, or blockers>]
drift_risks: [<volatile state that may change before resume, or "none">]
resources: [<owned processes, ports, temp dirs/DBs, cleanup still needed, or "none">]
next_action: <single concrete first move for the receiver>
```

## 2. Session Pause / Pickup Delta (When Switching Chats)

Add these 3 fields to the standard packet when pausing across time or switching hosts:

```yaml
workspace: <absolute repo path>
branch_or_sha: <git branch @ short SHA, or "not a git repo">
dirty_state: <clean | uncommitted changes listed briefly>
```

## 3. Quality Check Before Handing Off
- [ ] Can the receiver act on `next_action` without asking what happened previously?
- [ ] Are all verification claims backed by checks actually executed?
- [ ] Did you strip pasted code blocks, raw logs, and secrets?
- [ ] Are owned processes, ports, or disposable resources recorded (or `"none"`)?
- [ ] Does the packet stay context, not a claim that unrun checks still pass?
- [ ] Are settled decisions clearly separated from open questions/inferences?

# Compact Handoff Packet Pattern

> Canonical owner: sibling skill `context-handoff` (`skills/orchestration/context-handoff/`). Use its full schemas (`references/handoff-schemas.md`) and resume drift checks (`references/resume-protocol.md`) whenever emitting or resuming packets across stages, workers, or sessions.

## Minimal Inline Reference

```yaml
goal: <1-sentence observable outcome>
from: <stage name or ID>
status: <PASS | IN_PROGRESS | ISSUES | BLOCKED>
inspected_paths: [<exact file paths or ranges already read>]
decisions_locked: [<1-line settled choices downstream must keep>]
artifacts_changed: [<exact paths created/edited, or "none">]
verification: <exact command(s) + result, or "not run">
open_items: [<remaining tasks or blockers>]
drift_risks: [<volatile state that may change, or "none">]
next_action: <single concrete first move for the next stage>
```

Keep pointers short (target ≤25 lines), omit raw logs and secrets, and never mark `verification: PASS` unless actually executed.

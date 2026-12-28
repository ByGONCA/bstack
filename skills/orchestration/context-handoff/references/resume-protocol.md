# Resume Protocol

When starting from an existing handoff packet, validate **drift** cheaply instead of re-reading the entire project.

## Steps
1. **Check volatile anchors only** (when applicable):
   - Repo path and branch/HEAD match `workspace` and `branch_or_sha`.
   - `git status --short` matches `dirty_state` / `artifacts_changed`.
   - Files named in `next_action` and any live `resources` (ports/processes/temp DBs) match reality.
   - Treat the packet as **context, not proof that a check still passes**—re-verify claimed `PASS` checks before relying on them after drift or time gaps.
2. **Respect `decisions_locked`**:
   - Do not re-open settled decisions unless direct observation contradicts them.
3. **Handle drift or contradictions explicitly**:
   - **Small drift** (e.g., an unrelated file changed): note it in 1 line and proceed.
   - **Hard contradiction** (e.g., claimed `artifacts_changed` missing, branch diverged, verification now fails): pause, report the exact mismatch, and ask or fix before moving on.
4. **Trust `inspected_paths` selectively**:
   - Re-read a file from `inspected_paths` only when you are about to edit it or when its line numbers/behavior appear stale.
5. **Start with `next_action`**:
   - Avoid summarizing the whole packet back to the user unless they asked for a recap.

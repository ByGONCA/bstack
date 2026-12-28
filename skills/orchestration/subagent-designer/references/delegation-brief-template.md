# Delegation Brief Template

Use this template for **Mode 2 (Brief)**. Every brief must stand alone so a **fresh** subagent with zero access to the parent conversation can execute it cleanly and return a compact, verifiable report.

## Canonical Brief

```markdown
<!-- Optional poteto-mode hook: include ONLY if poteto-mode is installed/active -->
Read <absolute-path-to-poteto-mode>/worker.md before anything else.

## Goal
<1–2 sentences: what must be true when this task is done, and why.>

## Context (Pointers, Not Dumps)
- Repo / workspace: `<absolute path>`
- Target files / symbols:
  - `<path/to/file.ext>` (`<line range or symbol>`)
- Relevant constraints / prior decisions:
  - <Constraint or prior report finding in 1 line>
- Prior state (if retry/follow-up):
  - <Exact report summary or branch/SHA from previous attempt>

## Scope & Isolation
- **Allowed to write**: `<exact file(s), dir, or "none (read-only)">`
- **Do not touch**: `<shared files, unrelated modules, or other workers' slices>`
- **If shared state appears**: stop and report `BLOCKED` instead of editing concurrently.

## Done Predicate & Verification
- Done when: <Observable, binary condition>
- Verify by running:
  - `<exact command(s)>`
- (For measurements/benchmarks) Record: exact SHA/version, sample count, what one sample is, and execution order.

## Required Report Format
Return one concise report:
- **Status**: `PASS` | `ISSUES` | `BLOCKED`
- **Evidence**: <Exact command output summary and/or file:line references>
- **Changed files**: <List or "none">
- **Findings / Issues**: <List EVERY proven defect, not just the first>
- **Unverified / Gaps**: <Explicitly name anything you could not check>
```

## Quick Checklist Before Dispatching
- [ ] Can a fresh agent understand the task without reading the parent chat?
- [ ] Are file paths exact and small enough to avoid loading junk into context?
- [ ] Is write scope strictly disjoint from every other running worker?
- [ ] Is there an objective command or check proving completion?
- [ ] If `poteto-mode` is active, is the `worker.md` kickoff line first?
- [ ] If the task is trivial (1–2 edits/reads), should it stay in the main thread instead of spawning a subagent?

---
name: context-handoff
description: Compress work into compact handoff packets (<=25 lines) across sessions, subagents, or stages, preserving inspected paths, locked decisions, verification, and next action; resume with drift checks. Use when pausing, resuming, compacting, or handing work to another agent; not for durable Obsidian notes (obsidian-knowledge-extractor).
license: MIT
metadata:
  author: Bstack
  version: "1.2.0"
---

# Context Handoff (`/handoff`)

## Mission

Transfer **just enough verified state** between sessions, subagents, or workflow stages so the receiving agent resumes immediately without guessing, hallucinating prior checks, or re-reading the entire workspace.

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - **Emit** a compact handoff packet (for a new session, a fresh subagent, or the next pipeline stage).
  - **Resume** from an existing handoff packet by checking what is stale before acting.
  - **Compress** bloated notes/transcripts into pointers, locked decisions, and honest verification status.
- **Out of scope**:
  - Persisting long-term durable project knowledge into an Obsidian vault (use `obsidian-knowledge-extractor`).
  - Retrieving minimal context from an Obsidian vault before a task (use `obsidian-context-engineering`).
  - Designing reusable subagent specs or standalone task briefs from scratch (use `subagent-designer` — attach a `context-handoff` packet inside the brief when handing off prior state).
  - Designing multi-stage DAGs or execution tiers (use `workflow-architect`).

## Mode Selection

| Mode | Trigger | Output | Reference to load |
|---|---|---|---|
| **Emit** | Pausing work, finishing a stage, switching chat/agent, or before context compaction | Compact Handoff Packet (≤25 lines target) | `references/handoff-schemas.md` |
| **Resume** | Receiving a packet at the start of a new session or fresh worker | Staleness check + confirmed next action | `references/resume-protocol.md` |

Load only the reference file for the active mode.

## Core Procedure

### Mode 1: Emit (Compress State into a Packet)
1. **State the goal and status**: Write the observable goal in 1 sentence and mark honest status (`PASS` | `IN_PROGRESS` | `ISSUES` | `BLOCKED`).
2. **Use pointers, not payloads**: Record exact file paths, line ranges, symbols, branch/commit SHAs, and short conclusions—never paste full file contents, diffs, or raw logs.
3. **Separate settled vs. open**:
   - `decisions_locked`: choices the receiver must *not* re-debate unless a hard contradiction appears.
   - `open_items`: concrete remaining work, blockers, or unanswered questions.
4. **Capture real verification**: List only commands/checks actually executed in this session with their exact outcome (`PASS`, `FAIL`, or `not run`). Never imply unexecuted checks passed.
5. **Preserve unverified assumptions**: Explicitly label inferences, guesses, or external state that might drift before resume.
6. **Add a single next action**: Give the exact first move the receiver should execute (command, file to inspect, or decision gate).

### Context Pressure Check (When to Suggest `/compact`)
Skills cannot read exact host token counters or execute `/compact` automatically. Instead, watch for observable bloat signals:
- Changing phase/topic after a long multi-step implementation.
- Large file reads, diffs, or command logs accumulating across many turns.
- Re-reading already inspected files or losing track of earlier decisions.

When these appear, add 1 short notice before continuing: emit a compact `<=25`-line handoff packet first so state survives compaction, then suggest the user run `/compact` (or start a fresh session with that packet). Never claim an exact token percentage you cannot measure.

### Mode 2: Resume & Multi-Worker Synthesis (Validate Before Acting)
1. Read `references/resume-protocol.md`.
2. **Trust pointers, verify drift**: Check volatile state that could have changed since the packet was written (e.g., `git status`, active branch/HEAD, live resources, or whether referenced files still exist). Treat every handoff as **context, not proof that a check still passes**—re-run stale verification claims before building on them. Do **not** re-read every already-inspected file blindly.
3. **Reconcile multi-worker conflicts directly**: When merging packets from 2–4 parallel subagents, if two workers disagree on a fact, root cause, or file state, verify directly at `file:line` on the parent model—never average or guess.
4. **Surface contradictions immediately**: If current repo state contradicts `decisions_locked` or `artifacts_changed`, stop and report the mismatch before editing.
5. **Execute `next_action`** cleanly from the verified baseline.

## Optional `poteto-mode` Harmony

Works standalone on any provider. When `poteto-mode` is active:
- **Fresh-subagent handoffs**: Pair the emitted packet with a fresh subagent brief (`subagent-designer`) for retries, follow-ups, or fix rounds instead of dragging a bloated session forward.
- **Session pause / pickup**: Keep the packet concise and evidence-backed—no prose fluff, no unverified claims.

## Constraints

- Never include secrets, tokens, API keys, credentials, or sensitive `.env` values in a handoff packet.
- Never paste raw multi-page tool logs when a path + 2-line summary suffices.
- Never mark `verification` as `PASS` unless the check was actually executed and inspected.
- Keep standard packets concise (target ≤25 lines; link bulky artifacts by path).

## Completion Criteria

- Lead with 1 micro-trace line: `Handoff: <emitted|resumed> (<lines> lines, drift=<ok|conflict>)`.
- **Emit**: One self-contained packet containing goal, status, `inspected_paths`, `decisions_locked`, `artifacts_changed`, honest `verification`, `open_items`, `drift_risks`, `resources` (when any owned process/port/temp DB exists), and `next_action` — zero secrets, zero log dumps.
- **Resume**: Volatile state verified, any mismatch reported clearly, and work resumed directly from `next_action`.

## References

- `references/handoff-schemas.md` — Standard, stage-to-stage, and session-pause packet schemas.
- `references/resume-protocol.md` — Fast staleness check and contradiction handling when resuming.
- Companion skills: `subagent-designer` (delegation briefs) and `workflow-architect` (DAGs & stage gates).

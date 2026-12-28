# Delegation Brief Templates (By Worker Archetype)

Pick the archetype that matches the task. Every brief must stand alone so a **fresh** worker with zero parent chat history succeeds on the first try.

## Archetype A — Read-Only Researcher / Auditor (`light` or `standard`, `workspace: inherit`)

```markdown
<!-- Optional poteto-mode hook: include ONLY if poteto-mode is active -->
Read <absolute-path-to-poteto-mode>/worker.md before anything else.

## Goal
Audit/inspect <exact subsystem or question> and return verified findings so the parent can decide.

## Context & Read Budget
- Workspace: `<absolute path>`
- Inspect ONLY: `<exact dirs/files>` (skip `node_modules`, build outputs, and unrelated modules)
- Read budget: stop once the question is answered; do not scan unrelated files.

## Scope & Isolation
- **Allowed to write**: `none (read-only)`
- **If blocked or missing context**: stop immediately and return `BLOCKED`.

## Verification
- Ground every finding in exact `file:line` (and real command output if read-only checks ran).

## Required Report Format (<=25 lines)
- **Status**: `PASS` | `ISSUES` | `BLOCKED`
- **Findings (`P0 → P1 → P2`)**: `file:line` — concrete evidence — 1-line fix direction
- **Unverified / Gaps**: what could not be checked
```

## Archetype B — Bounded Implementer / Test Writer (`standard`, isolated `share`/`branch` if parallel)

```markdown
<!-- Optional poteto-mode hook: include ONLY if poteto-mode is active -->
Read <absolute-path-to-poteto-mode>/worker.md before anything else.

## Goal
<1–2 sentences: exact behavior or interface that must work when done.>

## Context (Pointers, Not Dumps)
- Workspace: `<absolute path>`
- Target files / symbols: `<path/to/file.ext>` (`<symbol or line range>`)
- Locked decisions / contract: <exact function signature, schema, or rule>
- Prior failure (if retry): <1–3 line summary of why the previous attempt failed>

## Scope & Isolation
- **Allowed to write**: `<exact disjoint file(s) or dir>`
- **Do not touch**: `<shared files, unrelated modules, other workers' slices>`
- **If shared state or ambiguity appears**: stop and return `BLOCKED` instead of guessing.

## Done Predicate & Verification
- Done when: <observable, binary condition>
- Verify by running: `<exact test/lint/build command(s)>`
- Never claim `PASS` unless the command actually ran and exited 0.

## Required Report Format
- **Status**: `PASS` | `ISSUES` | `BLOCKED`
- **Changed files**: `<list>`
- **Verification**: `<exact command + pass/fail counts>`
- **Issues / Unverified gaps**: `<every remaining issue or gap>`
```

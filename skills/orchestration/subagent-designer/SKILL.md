---
name: subagent-designer
description: Design reusable subagent blueprints, write standalone delegation briefs (Researcher, Implementer, Reviewer) with scope fences, read budgets, and verification gates, and audit briefs with lint-brief.mjs. Use when creating, improving, or auditing subagents/briefs; not for code diffs (cold-review).
license: MIT
metadata:
  author: Bstack
  version: "1.2.1"
---

# Subagent Designer

## Mission

Make subagents succeed **on the first run** without hallucinating, bloating context, colliding on files, or burning tokens—by giving every worker a tight goal, explicit read/write fences, the right archetype template, and a deterministic brief lint check (`scripts/lint-brief.mjs`).

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - **Generate** reusable provider-agnostic subagent blueprints.
  - **Brief** standalone task briefs using the 3 proven worker archetypes (Researcher, Implementer, Blind Reviewer).
  - **Audit** existing subagent specs or briefs deterministically (`scripts/lint-brief.mjs`) + targeted manual review.
- **Out of scope**:
  - Executing parallel fan-out races (use host-native parallel tools).
  - Auditing application code/diffs (use `cold-review`).
  - Designing full multi-stage DAGs (`workflow-architect`) or choosing model tiers (`model-routing`).

## Mode Selection

| Mode | Trigger | Output | Reference / Tool |
|---|---|---|---|
| **Generate** | Reusable role/persona across tasks | Provider-agnostic Blueprint | `references/subagent-blueprint-template.md` |
| **Brief** | One-off task handed to a worker | Archetype Delegation Brief | `references/delegation-brief-template.md` |
| **Audit** | Existing agent prompt/brief underperforming | Lint report + severity-ranked patch | `scripts/lint-brief.mjs` + `references/audit-checklist.md` |

## The 3 Proven Worker Archetypes (Pick One in Brief Mode)

1. **Read-Only Researcher / Auditor** (`standard`, never `light`; `workspace: inherit`):
   - Inspects targeted paths/docs, runs read-only checks, returns `<=25` lines of `file:line` pointers (never edits files, never dumps raw logs).
2. **Bounded Implementer / Test Writer** (`standard`, isolated `workspace: share`/`branch` if parallel):
   - Implements an already-decided interface/spec inside **disjoint** allowed paths, runs the exact test/build command, and returns changed files + real exit status.
3. **Zero-Context Blind Reviewer** (`standard` or `heavy`/`diverse-panel`, read-only):
   - Sees only the target diff/paths + neutral contract (zero parent chat history) and reports only proven `P0/P1/P2` defects (routes to `cold-review`).

## Core Design Procedure

### Mode 1: Generate (Reusable Blueprint)
1. **Single responsibility**: One clear outcome per role. Split roles that mix research, writing, and review.
2. **Least privilege**: Start read-only; grant write/shell/network only when required.
3. **Explicit fences**: Define `In scope`, `Out of scope`, **Read budget** (what NOT to scan), and **Escalation triggers** (when to stop and return `BLOCKED` instead of guessing).
4. **Structured return**: Require `PASS` | `ISSUES` | `BLOCKED`, `file:line` evidence, changed files, and `Unverified / Gaps`.

### Mode 2: Brief (Standalone Delegation Brief)
1. **Pass the ROI & Ambiguity Gates first** (per `model-routing` / `bstack-mode`): keep `<=3`-file or trivial edits in the parent thread; if scope or done criteria are unclear, ask 1–3 plain-language questions before spawning.
2. **Lead with Goal + Done Predicate**: 1–2 sentences stating the exact observable end state.
3. **Pass a Surgical Context Packet (Point, don't paste)**:
   - **Researcher / Bounded Implementer**: ~10-line packet (`file:line` pointers, symbols/SHAs, 2–3 hard constraints; never `>40` lines of source or full chat logs).
   - **Blind Reviewer (`/cold-review`)**: target diff/paths + neutral acceptance criteria only (zero parent reasoning).
4. **Lock Write Scope & Workspace Mode**: Exact writable paths (or `none (read-only)`), forbidden paths, and isolated workspaces (`share`/`branch`) when 2+ writers run concurrently.
5. **Set Read Budget & Stop Rule**: Name allowed directories and instruct returning `BLOCKED` on unexpected prerequisites or shared-file conflicts.
6. **Require Real Verification & Trace**: Name exact verification commands (no unrun `PASS` claims) and emit 1 trace line (`Subagent: <role> (<model/tier>, <read-only|isolated>) — <scope>`).

### Mode 3: Audit (Diagnose Why a Subagent/Brief Underperforms)
1. Run the deterministic brief linter first:
   ```powershell
   node scripts/lint-brief.mjs <path-to-brief-or-spec.md>
   ```
2. Load `references/audit-checklist.md` to inspect semantic issues (vague goal, wrong tier, missing isolation, leaky chat context).
3. Return `READY` | `NEEDS FIXES` | `UNSAFE` with `P0 → P1 → P2` findings and the minimal patched diff.

## Optional `poteto-mode` Compatibility Hook

Works standalone on any provider. When `poteto-mode` is installed and active:
- Prepend `Read <absolute-path-to-poteto-mode>/worker.md before anything else.` as line 1 of task briefs.
- Default to **fresh** subagents for retries/fix rounds (carrying the original brief + prior report).
- Use neutral capability hints (`light` | `standard` | `heavy` | `diverse-panel`) rather than hardcoded vendor slugs.

## Constraints

- Never grant destructive permissions (delete, force-push, deploy, external sends) without explicit human approval gates.
- Never allow two concurrent workers to write the same file without workspace isolation.
- Never paste secrets or raw multi-page logs into briefs.
- Never hardcode vendor-specific agent frontmatter in canonical Bstack blueprints.

## Completion Criteria

- Blueprint/brief includes single goal, explicit write/read fences, workspace isolation rule, verification command, and `PASS`/`ISSUES`/`BLOCKED` return contract.
- In Audit mode, `scripts/lint-brief.mjs` ran (when file is on disk) and every finding has a minimal patch.

## References

- `scripts/lint-brief.mjs` — zero-dependency deterministic linter for subagent briefs and blueprints.
- `references/subagent-blueprint-template.md` — canonical Mode 1 blueprint template.
- `references/delegation-brief-template.md` — Mode 2 templates for Researcher and Implementer briefs.
- `references/audit-checklist.md` — Mode 3 severity rubric.
- Companion skills: `model-routing`, `workflow-architect`, `context-handoff`, `cold-review`.

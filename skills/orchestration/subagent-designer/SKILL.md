---
name: subagent-designer
description: Design reusable subagent blueprints (role, minimal tools, I/O contract), write standalone delegation briefs with isolated write scopes and checks, and audit agent specs/briefs. Not for code diffs (use cold-review). Trigger when creating, improving, or reviewing a subagent or worker brief.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Subagent Designer

## Mission

Produce crisp, minimal, provider-agnostic **subagent blueprints** and **delegation briefs** that succeed on the first run without leaking context, colliding on files, or granting unnecessary permissions.

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - **Generate** reusable subagent definitions (role, scope, tools, permissions, prompt, output contract, anti-patterns).
  - **Brief** standalone one-off task delegation briefs for a worker/subagent.
  - **Audit** existing subagent specs or briefs for risk, ambiguity, overlap, or bloat.
- **Out of scope**:
  - Executing parallel fan-out races or aggregating multi-worker reports (use `swarm` when installed, or host-native parallel tools).
  - Reviewing or bug-hunting source code/diffs cold (use `cold-review` — Mode 3 here audits **subagent specs and briefs**, not application code).
  - Designing full multi-stage pipelines or deciding DAG ordering (use `workflow-architect`).
  - Choosing model tiers (`light`/`standard`/`heavy`/`diverse-panel`) for cost/quality tradeoffs (use `model-routing`).
  - Writing vendor-specific frontmatter into canonical Bstack specs. Keep specs neutral first; adapt to a host format only when the user asks.

## Mode Selection

Pick **one** mode based on the user's artifact:

| Mode | Trigger | Output | Reference to load |
|---|---|---|---|
| **Generate** | Reusable agent/role/persona used across tasks | Provider-agnostic Subagent Blueprint | `references/subagent-blueprint-template.md` |
| **Brief** | One-off task handed to a worker/subagent | Self-contained Delegation Brief | `references/delegation-brief-template.md` |
| **Audit** | Existing agent prompt, config, or brief needs review | Severity-ranked findings + minimal diff | `references/audit-checklist.md` |

Read only the reference file for the active mode.

## Core Design Procedure

### Mode 1: Generate (Reusable Subagent Blueprint)
1. **Confirm single responsibility**: Name one clear outcome the subagent owns. If it needs two unrelated toolsets or goals, split it into two roles—focused agents hallucinate less and stay cheaper to invoke.
2. **Default to least privilege**: Start read-only. Grant write, shell, network, or external mutation permissions only when the role cannot accomplish its outcome without them.
3. **Define explicit boundaries**: List both **In scope** and **Out of scope**, plus **Escalation triggers** (conditions where the agent must stop and return `BLOCKED` instead of guessing).
4. **Keep context small**: Specify inputs as file paths, line ranges, or compact packets rather than pasting entire files or full chat history.
5. **Lock the output contract**: Require a structured return (`PASS` | `ISSUES` | `BLOCKED`, evidence, changed files or findings, open gaps). This keeps the parent context clean.
6. **Add concrete anti-patterns**: Include 2–4 role-specific failure modes (e.g., "do not refactor outside the requested module", "do not claim tests passed without running them").
7. **Apply the `poteto-mode` compatibility hook** only if relevant (see section below).

### Mode 2: Brief (Standalone Delegation Brief)
1. **Lead with the goal and done predicate**: Write the observable end state in 1–2 sentences so the worker knows when to stop.
2. **Point, don't paste**: Give exact file paths, symbols, commands, or commit SHAs instead of dumping long source code into the brief.
3. **Isolate shared state**: When multiple workers may run concurrently, assign each a non-overlapping write scope (separate files, output directory, or worktree/branch). Never let two workers write the same file blindly.
4. **Specify verification**: Name the exact check the worker must execute (test command, lint, build, or proof artifact) and require its real output summary.
5. **Keep the brief self-contained**: Assume a fresh worker with zero access to the parent conversation. Include any prior constraint or correction directly.
6. **Require honest status reporting**: `PASS` (verified), `ISSUES` (every proven defect listed, not only the first), or `BLOCKED` (exact blocker and what is needed).

### Mode 3: Audit (Review Existing Subagent or Brief)
1. Load `references/audit-checklist.md`.
2. Evaluate against: single responsibility, least-privilege tools, isolation, verification gate, context discipline, escalation rules, and portability.
3. Rank findings by severity (`P0` unsafe/destructive or guaranteed collision → `P1` missing done predicate/verification or broad scope → `P2` context bloat or style friction).
4. Propose the smallest edit that fixes each finding—do not rewrite working sections unnecessarily.

## Optional `poteto-mode` Compatibility Hook

`subagent-designer` works standalone with **zero** dependency on `poteto-mode`. When `poteto-mode` (from `pstack`) is installed and active in the session:
- **Kickoff line**: Put `Read <absolute-path-to-poteto-mode>/worker.md before anything else.` as line 1 of every task brief so operator rules actually reach the spawned worker.
- **Fresh by default**: Treat retries, fix rounds, and follow-ups as briefs for a **fresh** subagent carrying the original goal, later directives, and prior report—only resume an existing worker if costly state (uncommitted checkout, live process) lives inside it.
- **Role-matched model tier**: Record a neutral **model capability hint** (`light` / `standard` / `heavy` / `diverse-panel`) so the host can map it to `pstack-models.mdc` or its native model selector without hardcoding vendor slugs inside the blueprint.

If `poteto-mode` is **not** installed, omit the `worker.md` line and keep the rest of the brief intact.

## Constraints

- Never hardcode vendor-specific agent frontmatter in canonical Bstack blueprints; present platform adapters (Antigravity, Claude Code, Cursor, Codex) only as optional translation notes when requested.
- Never grant destructive permissions (delete, force-push, deploy, external send) by default without explicit user approval gates.
- Never claim a subagent or brief is "production-ready" without stating whether it was tested on a real task or remains unverified.
- Never duplicate full `core/PRINCIPLES.md` rules or copy `poteto-mode` instructions verbatim into generated agents—reference them concisely.

## Completion Criteria

- **Generate**: One provider-agnostic blueprint containing role, scope (`in`/`out`), least-privilege tools, inputs, output contract, escalation triggers, anti-patterns, and verification rule.
- **Brief**: One standalone brief a fresh worker can execute without reading parent history, with isolated write scope, explicit verification command, and `PASS`/`ISSUES`/`BLOCKED` return format.
- **Audit**: Severity-ranked findings grounded in specific lines of the audited spec/brief, plus minimal targeted fixes.

## References

- `references/subagent-blueprint-template.md` — Canonical template for Mode 1 (Generate) and optional host-mapping notes.
- `references/delegation-brief-template.md` — Canonical template for Mode 2 (Brief), including the optional `poteto-mode` kickoff block.
- `references/audit-checklist.md` — Severity-ranked checklist for Mode 3 (Audit).
- Shared standards: `core/PRINCIPLES.md`, `core/QUALITY-STANDARDS.md`.
- Companion skills: `workflow-architect` (DAGs and script-vs-LLM ordering), `model-routing` (selecting `Model capability hint`), `context-handoff` (attaching prior state to fresh retry briefs), and `cold-review` (zero-context read-only code/diff audits).

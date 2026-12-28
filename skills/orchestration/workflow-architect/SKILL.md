---
name: workflow-architect
description: Design and optimize lean execution DAGs—choosing direct work, scripts, single subagents, parallel fan-out, or staged pipelines—with isolated state, binary gates, and minimal handoffs. Use when designing or simplifying a multi-step workflow; not for agent briefs (subagent-designer) or model tiers (model-routing).
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Workflow Architect (`/parallel`)

## Mission

Turn messy, multi-step, or recurring work into the **smallest verifiable workflow** that finishes cleanly with minimal context waste, clear entry/exit gates, and safe parallelism.

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - **Design** custom workflows or recurring pipelines (DAG shape, execution tier per step, entry/exit gates, handoff packet, recovery/idempotency rules).
  - **Optimize** an existing workflow by removing redundant reads, false parallelism, missing verification gates, and steps better solved by scripts.
- **Out of scope**:
  - Authoring individual subagent blueprints, standalone briefs, or auditing agent prompts (delegate to `subagent-designer`).
  - Choosing model capability tiers (`light`/`standard`/`heavy`/`diverse-panel`) for LLM steps (delegate to `model-routing`).
  - Compressing cross-session or cross-stage state payloads (use `context-handoff` as the canonical owner).
  - Executing the fan-out itself (use `swarm` when installed, or host-native parallel tools).
  - Replacing fixed `poteto-mode` playbooks (Bug fix, Feature, Refactoring, etc.) when one already fits cleanly.

## Mode Selection

| Mode | Trigger | Output | Reference to load |
|---|---|---|---|
| **Design** | New multi-step task, recurring process, or no existing playbook fits | Compact workflow DAG + per-step tier + gates + handoff packet | `references/execution-decision-matrix.md` and `references/workflow-patterns.md` |
| **Optimize** | Existing workflow feels slow, bloated, flaky, or token-heavy | Bottleneck findings + streamlined before/after DAG | `references/execution-decision-matrix.md` and `references/handoff-packet-pattern.md` |

Load only the references needed for the active mode.

## Core Procedure

### 1. State the Done Predicate & Constraints
Write the observable end state, hard constraints (safety, approval gates, shared resources), and what artifact proves completion. If a single direct step solves it, stop and skip workflow overhead.

### 2. Classify Each Step Using the Execution Ladder
Use `references/execution-decision-matrix.md` to pick the **cheapest reliable mechanism** for each unit of work:
1. **Direct execution** — small, localized, low context.
2. **Script / deterministic lever** — repeatable transform, check, search, or batch operation (zero LLM variance, rerunnable by reviewers).
3. **Single subagent** — heavy read/research or isolated slice that would pollute the main context.
4. **Parallel fan-out** — independent slices with **disjoint** writable state (or read-only checks).
5. **Staged pipeline / checkpointed loop** — dependent phases where each gate must pass before the next starts.

### 3. Build the DAG, Cap Fan-Out & Separate Shared State
- **Time-to-first-signal**: Run fast deterministic checks (tests, validator, git status/diff) *before* spawning any subagents so broken baselines fail in seconds.
- **Fan-out sweet spot (2–4 parallel workers)**: Group independent steps into **2–4** concurrent lanes only after verifying they have disjoint writable state (or are read-only). Above 4 concurrent writers, merge and synthesis overhead usually outweighs speed.
- When two steps touch the same artifact, either split ownership into separate files/worktrees or serialize them explicitly.

### 4. Attach Entry/Exit Gates, Partial-Failure Recovery & Compact Handoffs
- Every stage gets:
  - **Entry**: smallest set of inputs/pointers (never "re-read the whole repo").
  - **Exit gate**: binary, checkable proof (test result, validator exit 0, diff summary, screenshot, or fresh review verdict).
  - **Partial-failure recovery**: if 1 of N parallel workers fails or returns `BLOCKED`, keep the N-1 passing artifacts and retry **only** the failed slice in a fresh worker (escalating 1 tier per `model-routing` if it was a reasoning error)—never re-run the entire fan-out.
- Use the compact handoff packet in `references/handoff-packet-pattern.md` so downstream stages never rediscover already-inspected facts.

### 5. Optimize Existing Workflows (Optimize Mode Only)
Audit the current flow for the 5 highest-impact wastes:
1. **LLM doing script work** → replace with a deterministic script.
2. **Redundant context reads** → carry forward a compact handoff packet.
3. **False parallelism** → isolate shared state or serialize colliding steps.
4. **Late verification** → move fast checks earlier and split big sweeps into verifiable units.
5. **Over-orchestration** → collapse single-step wrappers or unnecessary intermediate reports.

## Optional `poteto-mode` Harmony

`workflow-architect` works standalone with zero dependency on `poteto-mode`. When `poteto-mode` is active:
- **Check playbooks first**: If the task maps cleanly to an existing `poteto-mode` playbook (e.g., Bug fix, Feature, Refactoring), use that playbook instead of inventing a custom workflow.
- **Map parallel lanes to `swarm`**: When a workflow has an independent fan-out stage, note that execution can use `swarm` (with `PASS` / `ISSUES` / `BLOCKED` reports) and delegate brief creation to `subagent-designer`.
- **Keep irreversible writes gated**: Pause for explicit human approval before destructive writes, deploys, force-pushes, or external messages.

## Constraints

- Never invent multi-stage pipelines for trivial 1–2 step tasks.
- Never parallelize steps that share mutable state without isolating ownership first.
- Never omit verification gates on stages that mutate code, data, or configuration.
- Never duplicate `subagent-designer` templates inline; reference them.

## Completion Criteria

- Lead with 1 micro-trace line: `Workflow: <designed|optimized> (<N> stages, <script|parallel|serial>)`.
- **Design**: One concise workflow containing done predicate, per-step execution tier, sequential vs. parallel DAG, isolated state boundaries, entry/exit gates, handoff packet shape, and failure/pause rules.
- **Optimize**: Concrete bottleneck list (grounded in the actual workflow) plus a leaner revised DAG explaining what was removed, scripted, reordered, or isolated.

## References

- `references/execution-decision-matrix.md` — Execution ladder (direct vs. script vs. subagent vs. parallel fan-out vs. staged pipeline).
- `references/handoff-packet-pattern.md` — Compact cross-stage handoff contract to avoid redundant reads.
- `references/workflow-patterns.md` — Reusable patterns (*research → build → fresh review*, *map-reduce*, *audit → fix → verify*, *fast-fail sweep*).
- Companion skills: `subagent-designer` (blueprints/briefs for subagent stages), `model-routing` (tier selection per LLM step), `context-handoff` (canonical cross-stage/session packets), and `cold-review` (zero-context read-only review gate).

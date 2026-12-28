---
name: cold-review
description: Spawn fresh, zero-context, read-only specialist reviewers (/cold-review) to audit code or diffs for bugs, error paths, security flaws, weak tests, and bloat without author bias. Use on /cold-review or for an independent code review; not for live API/DB checks (backend-verify) or agent specs (subagent-designer).
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Cold Review (`/cold-review`)

## Mission

Eliminate author bias ("the AI wrote it, so it probably works") by spawning **zero-context, read-only specialist reviewers** that see **only** the artifact under review (diff, file paths, or command output) — never the conversation history, excuses, or reasoning that produced it.

## Scope & Boundaries

- **In scope (`orchestration`)**:
  - Dispatching 1 or more fresh, isolated, **read-only** specialist reviewers against concrete code, diffs, configs, or tests.
  - Framing the prompt so the reviewer assumes **nothing** is correct until proven by direct inspection or test execution.
  - Consolidating proven defects (`P0 → P1 → P2`) with exact `file:line` evidence and discarding speculative fluff.
- **Out of scope**:
  - Letting the reviewer edit code directly during the review pass (reviewers diagnose; fixes happen in a separate pass or builder step).
  - Passing conversation history, design rationales, or "what I tried to do" into the reviewer's prompt.
  - Multi-stage pipeline design (`workflow-architect`), general subagent blueprints (`subagent-designer`), or design-only adversarial debates (`interrogate` when `pstack` is installed).

## Zero-Context Quarantine Rule (Non-Negotiable)

Every spawned reviewer receives **only**:
1. The exact target (file paths, line ranges, commit SHA, or `git diff` command).
2. The user's **objective contract** (what the artifact must do — 1–2 neutral sentences, no hints about how it was implemented).
3. One specialist lens from `references/specialist-lenses.md`.
4. Read-only permissions + verification commands if safe to run (never mutate files).

Every spawned reviewer is **denied**:
- Parent chat transcript or summary of the author's reasoning.
- Statements like "this already passes" or "we just fixed X" (let the reviewer verify or fail it independently).
- Leading questions ("does this look good?"). Always frame neutrally/adversarially: *"Assume defects exist. Prove or disprove them from the code."*

## Execution Procedure

### 1. Select the Target & Right-Size Lenses
Identify the exact files, diff, or SHA. Right-size lens count to the actual diff so small changes never over-spawn:
- **`<50` lines (low risk)**: **1 lens** (*Bug & Edge-Case Hunter*).
- **`50–300` lines**: **2 lenses** (*Bug & Edge-Case* + *Error Paths* or *Tests*).
- **`>300` lines or auth/DB/concurrency/security**: **3–4 lenses** in parallel (disjoint read-only).

Load only the chosen lenses from `references/specialist-lenses.md`:
- **Bug & Edge-Case Hunter** *(default)*
- **Error & Failure-Path Auditor** *(APIs, async, IO, retries, parsing)*
- **Security & Boundary Checker** *(auth, input parsing, secrets, permissions, SQL/shell)*
- **Test & Verification Skeptic** *(checks whether tests actually fail on broken behavior)*
- **Simplicity & Bloat Reviewer** *(dead code, unnecessary abstractions, hidden state)*

### 2. Choose Capability Tier (Pair with `model-routing`)
- Routine check or single narrow file: `standard` (or `light` only for mechanical checklist sweeps with binary checks).
- Subtle bugs, concurrency, security, or cross-module changes: `heavy` or `diverse-panel` (a different model family catches blind spots the author model shares).

### 3. Build the Blind Brief
Use this exact stripped-down structure per specialist:

```markdown
<!-- Optional poteto-mode hook: include ONLY if poteto-mode is active -->
Read <absolute-path-to-poteto-mode>/worker.md before anything else.

You are an independent, read-only <SPECIALIST LENS>.
You have ZERO prior context about how this code was written. Assume it may contain bugs, hidden failures, or misleading assumptions.

Target: <exact file paths, line ranges, commit SHA, or diff command>
Expected behavior: <1–2 neutral sentences stating what must hold>
Lens focus: <bullet list from references/specialist-lenses.md>

Rules:
- Read-only: do NOT edit any files.
- Report ONLY proven defects or concrete unverified risks—cite exact file:line and failure trigger.
- List EVERY proven issue you find, not just the first.
- If a check cannot be run, mark it UNVERIFIED. Never claim a test passed without running it.

Return:
- Status: PASS | ISSUES | BLOCKED
- Findings (P0 → P1 → P2): exact file:line, trigger/repro, why it breaks, smallest fix direction
- Unverified gaps: <what you could not prove>
```

### 4. Spawn Fresh, Kill False Positives & Aggregate Honestly
- Spawn all selected specialists in **parallel** as **fresh** subagents (never resume the builder agent), emitting 1 compact trace line per spawn or batch (`Cold review: <N> lenses (<model/tier>, read-only) — <target>`).
- **Strict proof bar (False-Positive Killer)**: Spot-check every `P0`/`P1` directly at `file:line` on the parent model. If a finding cannot name the exact failing input, broken invariant, or concrete trigger, downgrade to `P2` or discard it.
- Deduplicate overlapping findings and rank by severity (`P0` broken behavior/data loss/security → `P1` real bug/edge case/missing error handling/fake test → `P2` bloat/readability/fragility).
- **Do not fix silently inside `/cold-review`**: present the consolidated verdict first (or fix only if the user explicitly asked to review *and* fix).

## Optional `poteto-mode` Harmony

Works standalone on any provider. When `poteto-mode` is active:
- Prepend `Read <abs-path>/worker.md before anything else.` to each reviewer brief.
- Use a different model family when available for high-stakes second opinions (`diverse-panel` per `model-routing`).
- Keep the final report short, declarative, and grounded in exact `file:line` evidence.

## Constraints

- Never leak the author's reasoning, excuses, or prior chat into the reviewer brief.
- Never allow a `/cold-review` reviewer to edit repository files.
- Never downgrade a proven `P0`/`P1` finding just because the parent originally wrote the code.
- Never claim "no bugs found" when tests or runtime paths were `UNVERIFIED` — state the exact gap.

## Completion Criteria

- At least 1 fresh, read-only, zero-context specialist executed against the real target.
- Every reported finding cites exact `file:line` evidence and a concrete failure trigger.
- One compact consolidated report emitted: verdict (`PASS` / `ISSUES` / `BLOCKED`), ranked findings (`P0 → P1 → P2`), and explicit `UNVERIFIED` gaps.

## References

- `references/specialist-lenses.md` — Ready-to-use read-only specialist focus lists.
- Companion skills: `subagent-designer` (general brief design), `model-routing` (tier & `diverse-panel` selection), `workflow-architect` (placing cold review as a stage gate).

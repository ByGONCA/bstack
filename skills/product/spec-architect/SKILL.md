---
name: spec-architect
description: Turn vague feature ideas into lean, verifiable specs (problem, non-goals, acceptance criteria, edge cases, vertical slices) before coding. Use on /spec or non-trivial features; not for UI polish (ui-design-orchestrator) or code review (cold-review).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Spec Architect (`/spec`)

## Mission

Eliminate vague requirements and scope creep before a single line of code is written—turning a rough idea into a compact, testable specification that engineers and stakeholders can approve in 2 minutes.

## Scope & Boundaries

- **In scope (`product`)**:
  - Problem statement, target user, and measurable success outcome.
  - Explicit **In Scope** vs. **Non-Goals** (what we intentionally refuse to build in v1).
  - Testable **Acceptance Criteria** (`Given / When / Then` or concrete pass/fail assertions).
  - Edge-case & failure-mode matrix (empty states, permissions, concurrency, invalid inputs, rollbacks).
  - **Vertical Slice Plan** (ordered, independently shippable increments—no horizontal "build all DB then all UI" layers).
- **Out of scope**:
  - Writing production code, choosing low-level CSS tokens (`ui-anti-slop`), or designing multi-agent DAGs (`workflow-architect`).
  - Bloated 20-page PRDs filled with filler prose, personas, or invented market statistics.

## Workflow

1. **Ground in reality first**: Inspect existing repo docs, schemas, or routes relevant to the request so the spec reflects actual constraints rather than guesses.
2. **Surface unknowns (max 3–5 sharp questions)**: Ask only high-leverage product/UX/scope questions whose answers materially change the architecture or v1 boundary. Offer a recommended default for each.
3. **Draft the lean spec** (load `references/spec-template.md` for the exact structure):
   - **Problem & Goal**: 2–3 sentences stating *who* is blocked, *what* fails today, and *what* changes when done.
   - **Non-Goals**: At least 2 concrete exclusions to prevent scope drift.
   - **User Flows & Acceptance Criteria**: Observable, binary pass/fail behaviors.
   - **Edge Cases & Failure Modes**: Empty, unauthorized, duplicate/retry, partial failure, scale/limit boundaries.
   - **Vertical Slices**: Smallest end-to-end shippable Slice 1 (MVP) + follow-up slices.
   - **Verification Plan**: Exact tests, metrics, or manual checks proving each acceptance criterion.
4. **Sanity-check against bloat**: Cut any requirement that does not serve the stated goal. Flag assumptions explicitly as `Assumption` (never present them as confirmed facts).
5. **Confirm before implementation**: Ask for explicit sign-off on Slice 1 and open assumptions before handing off to implementation.

## Constraints

- Never invent user research, metrics, or stakeholder decisions—label guesses as `Assumption`.
- Keep the full spec concise (target `<=120` lines for typical features).
- Every acceptance criterion must be objectively verifiable (no vague "fast", "intuitive", or "clean").
- Never start coding inside `/spec` unless the user explicitly approves the spec and asks to implement.

## Completion Criteria

- Lead with 1 micro-trace line: `Spec: drafted (<N> ACs, <N> non-goals, <N> slices)`.
- Spec includes Problem/Goal, explicit Non-Goals, testable Acceptance Criteria, Edge Cases, and Vertical Slices.
- Every open ambiguity is either resolved by the user or explicitly listed under `Open Questions / Assumptions`.

## References

- `references/spec-template.md` — canonical lean feature specification template.

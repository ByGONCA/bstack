---
name: idea-forge
description: 5-lens ideation (first principles, leverage, friction, cross-domain, devil's advocate) with anti-slop filter and Quick Win/Big Bet/Wildcard portfolio. Use for new ideas/strategy; not v1 specs.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Idea Forge (`/ideas`)

## Mission

Generate **distinctive, high-leverage, non-obvious ideas**—not generic AI brainstorm lists—by attacking a problem through five orthogonal lenses, killing bland filler, and ranking the survivors into an actionable portfolio.

## Scope & Boundaries

- **In scope (`product`)**:
  - Product/feature ideation, technical strategy exploration, workflow simplification, alternative architectures, and reframing stuck problems.
  - Turning raw observations from `codebase-research` or `deep-research` into sharp options worth testing.
- **Out of scope**:
  - Locking an already-chosen idea into a v1 spec with acceptance criteria (use `spec-architect`).
  - Finding concrete bugs or drift in existing code (use `codebase-research`).
  - Verifying external docs/APIs (use `deep-research`).

## When to Apply Implicitly

Use this lens briefly even without being explicitly asked whenever:
- A proposed approach feels overly complex, incremental, or patches symptoms instead of redesigning the root.
- A user asks *"how could we make this better?"* or *"is there a smarter way?"*.
- You are about to add a new abstraction or feature when **deleting or automating** something might deliver 10x the payoff.

## Workflow

1. **Anchor in real context first**: Start from actual constraints, user friction, or facts from the workspace (pair with `codebase-research` or `deep-research` if context is missing). Never brainstorm in a vacuum.
2. **Generate through 5 orthogonal lenses** (see `references/ideation-lenses.md` for deep prompts & cross-domain analogies):
   - **L1 — First Principles & Inversion**: What can we *remove* instead of add? How would this fail catastrophically in 6 months?
   - **L2 — 10x Leverage**: What manual, fragile, or repeated step should become a deterministic tool, check, or generator?
   - **L3 — User Friction**: Where does real time, cognitive load, or trust leak in the user's actual flow?
   - **L4 — Cross-Domain Transfer**: What proven pattern from another discipline (compilers, SRE, games, finance, aviation, UX) solves this cleaner?
   - **L5 — Devil's Advocate**: Which core assumption or "rule" of the current project might actually be wrong?
3. **Optional multi-perspective panel (high-stakes forks)**:
   - When the decision is big or novel, spawn 2–3 isolated read-only workers via `subagent-designer` (`model-routing`: `diverse-panel` or `standard`, **one lens group per worker**) so perspectives do not anchor on each other. Keep filtering, critique, and final synthesis on the strong parent model.
4. **Apply the Anti-Slop Kill Filter** (cut ruthlessly before presenting):
   - Delete generic filler (*"add dashboards"*, *"use AI"*, *"add caching"*, *"improve UX"*, *"add plugins"*) unless tied to a concrete mechanism and specific bottleneck.
   - Delete ideas that duplicate existing features or solve imaginary future problems.
5. **Deliver a Ranked Portfolio** (lead with 1 micro-trace line: `Ideas: 5 lenses → <N> survivors after anti-slop filter`, cap at 5–7 sharp survivors):
   - **`Quick Wins`** (hours, low risk, immediate compounding value).
   - **`Big Bets`** (larger effort, step-change capability or simplification).
   - **`Wildcards`** (contrarian/non-obvious angle worth a cheap prototype or debate).
   - Each survivor lists: *Mechanism* · *Why now (anchor)* · *Payoff* · *Main risk/cost* · *Cheapest next test*.
6. **Bridge to execution**: Point the chosen idea to its natural next step: `deep-research` (validate feasibility), a throwaway prototype, or `spec-architect` (`/spec` to lock v1).

## Constraints

- Quality over volume: 5 anchored, surprising ideas beat 20 generic bullets.
- Never present speculative ideas as proven facts—label assumptions clearly.
- Never skip the inversion / devil's advocate lens; challenging the premise often uncovers the best idea.
- Avoid coding inside ideation unless the user explicitly asks to prototype or build a chosen option.

## Completion Criteria

- Ideas span multiple lenses (including inversion/subtraction and at least one non-obvious angle).
- Generic filler removed via the anti-slop filter.
- Survivors grouped into `Quick Wins` / `Big Bets` / `Wildcards` with concrete anchors, risks, and cheapest next tests.

## References

- `references/ideation-lenses.md` — lens prompts, anti-slop kill checklist, cross-domain analogy bank, and multi-perspective subagent contract.

---
name: ui-design-orchestrator
description: Run the 4-stage Bstack UI pipeline (layout → anti-slop → alignment → motion) with clarify-first gates, Wiring Gate, and Motion Gate. Use for full page builds, redesigns, screenshot builds, or full UI audits; not for single-issue UI fixes.
license: MIT
metadata:
  author: Bstack
  version: "1.3.0"
---

# UI Design Orchestrator (`/ui`)

## Fixed Pipeline Order
1. **`responsive-layout-architect`** — Matrix, container-query sidebar sync, wiring, and structural overflow. *Exit: Wiring Gate + matrix drafted.*
2. **`ui-anti-slop`** — Semantic tokens, Light/Dark parity, noise/line/radius diet, contrast, dead CSS. *Exit: AI Slop Score `0–10`.*
3. **`ui-alignment-ruler`** — Live DOM geometry, divider seams, Light/Dark hairline check, before/after screenshots. *Exit: `Motion Gate: PASS`.*
4. **`ui-motion-craft`** — Product vs. Marketing motion, 60fps tokens, `prefers-reduced-motion`. *Exit: Fluidity Score `0–10`.*

## Routing & Gates
- **Full build / redesign**: Run `1 → 2 → 3 → 4` strictly in order. Never invoke Stage 3 before Stage 2 or Stage 4 before `Motion Gate: PASS`.
- **Screenshot / URL / Repo study mode**: When drawing inspiration from reference sites, screenshots, or component repos without losing brand identity: (1) for **multiple URLs/repos or heavy HTML/CSS**, offload each to a disposable read-only `standard` subagent returning `<=20` lines (never dump raw markup/CSS into the parent thread); (2) separate **structural patterns** (hierarchy, density, action grouping) from **identity** (colors, type, branding); (3) emit `Adopt | Adapt to our tokens | Reject` plus 1 cost-gate line (`deps/bundle | GPU/blur | a11y | license`) before coding; (4) implement chosen ideas as bespoke HTML/CSS-first components using our own tokens (never copying third-party identity or heavy JS widgets).
- **Single-concern task**: Invoke **only** the single owning skill (skip the pipeline).
- **Clarify before guessing**: Pause with brief questions whenever backend/AI wiring is missing, screenshot intent is ambiguous, existing brand identity is at risk, shared seam heights would change across pages, or motion mode is unclear.
- **Fresh-context review (full builds / major redesigns)**: Before final handoff on a full pipeline run, invoke `cold-review` (or an independent read-only subagent) focused solely on catching residual slop, **duplicate metadata** (same fact shown 2+ times in one card/view), dead controls, missing A11y basics, and contrast bugs — agents often miss these inside the same build context. When screenshots are available, also answer 3 art-direction questions and apply **1** targeted polish pass if needed: *(1) What looks most generic/AI-made? (2) Where is hierarchy weakest? (3) What single visual change lifts this from 7/10 to 9/10?*

## Completion Report (Replaces Individual Stage Reports)
When chained, emit **one** compact summary (lead with 1 micro-trace line: `UI pipeline: slop <b->a>, align <N deltas/static>, motion <PASS|skip>`):
- Clarifications resolved (or pending).
- Matrix & Wiring status (`WIRED` / `MISSING-BACKEND` / `EXPLICIT-MOCK`).
- Scores: AI Slop (`before -> after`, lower is better), Alignment deviations (`0` remaining / static-only), Fluidity (`before -> after`, higher is better).
- Screenshots captured (if browser available) and exact verification commands run.

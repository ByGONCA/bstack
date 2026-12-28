---
name: ui-design-orchestrator
description: Run the ordered 4-stage Bstack UI pipeline (responsive-layout-architect → ui-anti-slop → ui-alignment-ruler → ui-motion-craft) with clarify-first checkpoints, Real App Wiring Gate, and Motion Gate. Use for full end-to-end page builds, dashboard redesigns, "build from this screenshot", "looks broken", or "full UI audit". Do NOT duplicate child checklists; route to each owning skill.
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# UI Design Orchestrator

## Fixed Pipeline Order
1. **`responsive-layout-architect`** (`skills/engineering/responsive-layout-architect/`) — Matrix, container-query sidebar sync, wiring, and structural overflow. *Exit: Wiring Gate + matrix drafted.*
2. **`ui-anti-slop`** (`skills/design/ui-anti-slop/`) — Semantic tokens, Light/Dark parity, noise/line/radius diet, contrast, dead CSS. *Exit: AI Slop Score `0–10`.*
3. **`ui-alignment-ruler`** (`skills/design/ui-alignment-ruler/`) — Live DOM geometry, divider seams, Light/Dark hairline check, before/after screenshots. *Exit: `Motion Gate: PASS`.*
4. **`ui-motion-craft`** (`skills/design/ui-motion-craft/`) — Product vs. Marketing motion, 60fps tokens, `prefers-reduced-motion`. *Exit: Fluidity Score `0–10`.*

## Routing & Gates
- **Full build / redesign**: Run `1 → 2 → 3 → 4` strictly in order. Never invoke Stage 3 before Stage 2 or Stage 4 before `Motion Gate: PASS`.
- **Screenshot / URL study mode**: When asked to build from a screenshot or visual reference, extract *hierarchy, spacing rhythm, density, and visual structure* first — then map them to the app's **own** tokens and data (never copy third-party brand identity, copy, or mock data blindly).
- **Single-concern task**: Invoke **only** the single owning skill (skip the pipeline).
- **Clarify before guessing**: Pause with brief questions whenever backend/AI wiring is missing, screenshot intent is ambiguous, existing brand identity is at risk, shared seam heights would change across pages, or motion mode is unclear.
- **Fresh-context review (full builds / major redesigns)**: Before final handoff on a full pipeline run, do one independent review pass (or subagent) focused solely on catching residual slop, dead controls, missing A11y basics, and contrast bugs — agents often miss these inside the same build context. When screenshots are available, also answer 3 art-direction questions and apply **1** targeted polish pass if needed: *(1) What looks most generic/AI-made? (2) Where is hierarchy weakest? (3) What single visual change lifts this from 7/10 to 9/10?*

## Completion Report (Replaces Individual Stage Reports)
When chained, emit **one** compact summary:
- Clarifications resolved (or pending).
- Matrix & Wiring status (`WIRED` / `MISSING-BACKEND` / `EXPLICIT-MOCK`).
- Scores: AI Slop (`before -> after`, lower is better), Alignment deviations (`0` remaining / static-only), Fluidity (`before -> after`, higher is better).
- Screenshots captured (if browser available) and exact verification commands run.

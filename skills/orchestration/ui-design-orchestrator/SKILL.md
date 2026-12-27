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
- **Single-concern task**: Invoke **only** the single owning skill (skip the pipeline).
- **Clarify before guessing**: Pause with brief questions whenever backend/AI wiring is missing, screenshot intent is ambiguous, existing brand identity is at risk, shared seam heights would change across pages, or motion mode is unclear.

## Completion Report (Replaces Individual Stage Reports)
When chained, emit **one** compact summary:
- Clarifications resolved (or pending).
- Matrix & Wiring status (`WIRED` / `MISSING-BACKEND` / `EXPLICIT-MOCK`).
- Scores: AI Slop (`before -> after`), Alignment deviations (`0` remaining / static-only), Fluidity (`before -> after`).
- Screenshots captured (if browser available) and exact verification commands run.

# `ui-design-orchestrator`

Thin router that executes the 4 Bstack UI skills in their fixed order of work with shared handoffs and hard gates.

- **Category**: `orchestration`
- **Status**: `active`
- **Owner**: Bstack
- **Canonical path**: `skills/orchestration/ui-design-orchestrator/SKILL.md`

## Pipeline

1. `responsive-layout-architect` (layout matrix, container queries, A11y, i18n, forms, images/CLS, Real App Wiring Gate)
2. `ui-anti-slop` (tokens, Light/Dark parity, contrast, noise/line/radius diet, dead CSS cleanup, AI Slop Score)
3. `ui-alignment-ruler` (DOM geometry deltas, seam checks, X-Ray overlay, Motion Gate)
4. `ui-motion-craft` (Product vs. Marketing motion modes, 60fps tokens, `prefers-reduced-motion`, Fluidity Score)

## Verification & Evaluation

See `evaluations/test-cases/orchestration-ui-design-orchestrator-suite.md`.

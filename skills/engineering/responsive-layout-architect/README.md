# `responsive-layout-architect`

Plan and verify responsive app-shells across `375px` → `1920px+`, keep components synchronized across sidebar/panel states with CSS container queries and `clamp()`, survive extreme content, and enforce real app wiring (zero fake HTML-only components by default).

- **Category**: `engineering`
- **Status**: `active`
- **Owner**: Bstack
- **Canonical path**: `skills/engineering/responsive-layout-architect/SKILL.md`

## Purpose

Prevent desktop-only layouts that break on mobile or when sidebars toggle, and stop AI agents from shipping screenshot-inspired HTML stubs disconnected from real application state, data, and routes.

## Usage

Activate automatically when building/fixing responsive UI or screenshot-inspired components, or invoke manually with `/responsive-layout-architect`:

- "Design this dashboard so cards stay synced when the sidebar opens and closes across all screen sizes."
- "Build this view inspired by the screenshot and wire it to our real API, state, and routes."
- "Audit this page for mobile overflow, extreme content breakage, and dead buttons."

## Supporting Files

- `SKILL.md` — Canonical instructions, pre-code matrix workflow, Real App Wiring Gate, and verification report.
- `references/layout-state-matrix.md` — Breakpoints, shell state matrix template, container-query/`clamp()` recipes, extreme-content checklist, and wiring audit table.

## Verification & Evaluation

See `evaluations/test-cases/engineering-responsive-layout-architect-suite.md`.

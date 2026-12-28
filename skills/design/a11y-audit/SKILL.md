---
name: a11y-audit
description: Audit WCAG AA accessibility (keyboard nav, focus trap/restore, Light/Dark contrast, ARIA, semantic headings, >=44px targets, reduced-motion). Use on /a11y or interactive UI work; not for layout/slop polish.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Accessibility Audit (`/a11y`)

## Mission

Find and fix real WCAG 2.1 AA barriers that lock out keyboard, screen-reader, low-vision, or touch users—grounded in actual markup/CSS or live browser checks, never vague "add ARIA" advice.

## Scope & Boundaries

- **In scope (`design`)**:
  - Semantic HTML (`button` vs `div`, landmarks, single `h1` + ordered heading hierarchy), labels/descriptions (`label`/`for`, `aria-label` on icon-only controls, `aria-describedby` for inline errors, `aria-live` for status/toasts).
  - Keyboard navigation (`Tab` order, visible `:focus-visible`, `Esc` closes modals/drawers, focus trap + restore to trigger).
  - Contrast (`4.5:1` body text, `3:1` large text & UI borders/icons) in **both** Light and Dark modes, touch targets `>=44×44px` on mobile, and `prefers-reduced-motion`.
- **Out of scope**:
  - Aesthetic token redesign (`ui-anti-slop`), DOM ruler seam math (`ui-alignment-ruler`), or choreography (`ui-motion-craft`).

## Workflow

1. **Inspect interactive surfaces**: Check forms, modals/dialogs, menus, tabs, tables, icon-only buttons, and media controls.
2. **Audit the 5 core dimensions**:
   - **Semantics**: Native HTML controls first (`<button>`, `<a>`, `<dialog>`, `<details>`) before ARIA workarounds.
   - **Keyboard**: Every action reachable without a mouse; logical `Tab` order; no keyboard traps; `Esc` dismisses overlays cleanly and restores focus.
   - **Focus & Contrast**: Visible focus indicator on all interactive elements; WCAG AA contrast verified in Light **and** Dark themes.
   - **Forms & Errors**: Linked labels, `aria-invalid` + `aria-describedby` inline error text, no color-only error signaling.
   - **Touch & Motion**: `>=44px` mobile hit areas; `prefers-reduced-motion` respected.
3. **Fix root causes cleanly**: Prefer native HTML over `role=` + manual keydown hacks; never strip `:focus-visible` outlines without a clear replacement.
4. **Verify & emit compact report**: Lead with 1 micro-trace (`A11y: <PASS|ISSUES> (P0=<n>, P1=<n>, <live|static>)`) and list `file:line`, impacted user group, and minimal fix.

## Constraints

- Never mark contrast or live keyboard flow as verified without measuring/testing in a browser (label static review explicitly as `static-only`).
- Never add redundant or misleading ARIA roles that break native semantics.

## Completion Criteria

- Micro-trace emitted with honest `live` vs `static` status.
- Every `P0`/`P1` barrier has `file:line`, concrete user impact, and minimal fix.

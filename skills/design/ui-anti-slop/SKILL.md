---
name: ui-anti-slop
description: Audit, declutter, or visually polish UI to strip generic AI-generated clutter ("AI slop"), lock semantic design tokens with Light + Dark mode parity, enforce noise/divider/radius budgets, check WCAG AA contrast, and remove dead CSS. Use when an interface feels cheap, looks generic, has too many boxes/lines/bubble cards, missing dark/light mode, or inconsistent colors/typography. Do NOT use for full end-to-end page builds (ui-design-orchestrator), responsive grid/app wiring (responsive-layout-architect), DOM ruler math (ui-alignment-ruler), or animation (ui-motion-craft).
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# UI Anti-Slop

## Scope
- **In**: Auditing/fixing visual slop (color, card soup, line soup, bubble radii, typography, copy, facade UX), locking semantic tokens + Light/Dark parity, WCAG AA contrast, cleaning dead CSS/`!important`, AI Slop Score (`0–10`).
- **Out**: Responsive matrix/container queries/app wiring (`responsive-layout-architect`), DOM centering/seam math (`ui-alignment-ruler`), motion (`ui-motion-craft`).

## Core Rules
1. **Identity Lock First**: Reuse existing tokens. If none exist, propose one minimal semantic token block (`--bg`, `--surface`, `--surface-elevated`, `--text`, `--text-muted`, `--border`, `--accent`, radius + spacing scales). **Pause to ask** only when changing existing brand colors/accents or when a bold gradient/shape might be intentional branding.
2. **Noise Budget**: Follow `references/slop-catalog.md` §2 as the single source of truth (1 primary accent, max 2 bordered nesting levels, no resting-card shadows, whitespace/tint over header/sidebar/dashboard dividers).
3. **Radius Discipline**: No `rounded-full` / inflated bubble radii on cards, panels, or dialogs; reserve `rounded-full` for avatars, status dots, and compact pills/toggles (`<= 28px` height).
4. **Light + Dark Parity**: Define every semantic token for **both** modes; never hardcode `#000000`/`#FFFFFF` (`bg-black`, `text-white`) on shared surfaces.
5. **Hierarchy, Copy & Clean CSS**: 3-second scan order (`title -> primary action -> content`), clear heading scale, `tabular-nums` on metrics/tables, `60–75ch` prose cap, WCAG AA contrast in both themes, no emojis as UI icons, no cliché AI copy/fake names, and strip superseded CSS/`!important` left behind.

## Workflow
1. **Inspect** existing CSS variables, theme files, Tailwind config, and component primitives.
2. **Score Baseline (`0–10`)** using `references/slop-catalog.md` (load on demand during audits).
3. **Lock Tokens & Theme Parity** — consolidate stray colors/radii into semantic Light + Dark tokens.
4. **Apply Noise, Line & Radius Diet** — flatten card soup, strip line soup, fix bubble radii, drop unmotivated glows/gradients/badges.
5. **Tighten Typography, Contrast, Copy & CSS** — fix WCAG AA contrast, `tabular-nums`, concise copy, and dead CSS/`!important`.
6. **Verify** both themes and emit the compact report below (if project has lint/build/typecheck, run and report exact output).

## Constraints & Edge Cases
- Never delete real product functionality, data, or documented brand identity.
- Third-party UI library defaults: override only offending tokens/styles, do not rewrite the library.
- Single-theme legacy app: map current colors to semantic tokens first, then add the complementary mode without breaking the existing one.

## Output & Gate
- **AI Slop Score**: `before -> after` (`0–10`, lower is cleaner).
- **3-Second Scan**: `(1) Primary focus`, `(2) Primary action`, `(3) Clutter removed`.
- **Changes Applied**: Tokens/Theme Parity, Noise/Line/Radius Diet, Typography/Copy/CSS Cleanup.
- **Next Handoff**: `ui-alignment-ruler` for seam/centering verification.
- *Skip standalone report when running under `ui-design-orchestrator` (merged into its final summary).*

## References
- `references/slop-catalog.md` — Full AI slop checklist, §2 noise budget, and `0–10` rubric.
- Siblings: `ui-alignment-ruler`, `ui-motion-craft`.

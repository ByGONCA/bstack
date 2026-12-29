---
name: ui-anti-slop
description: Strip AI UI clutter, lock semantic tokens with Light/Dark parity, enforce noise/divider/radius budgets, check WCAG AA contrast, and remove dead CSS. Use when UI looks generic or boxy; not for layout/wiring, alignment, or motion.
license: MIT
metadata:
  author: Bstack
  version: "1.4.0"
---

# UI Anti-Slop

## Scope
- **In**: Auditing/fixing visual slop (color, card soup, line soup, bubble radii, typography, copy, facade UX), locking semantic tokens + Light/Dark parity, WCAG AA contrast, cleaning dead CSS/`!important`, AI Slop Score (`0–10`).
- **Out**: Responsive matrix/container queries/app wiring (`responsive-layout-architect`), DOM centering/seam math (`ui-alignment-ruler`), motion (`ui-motion-craft`).

## Core Rules
1. **Identity Lock First**: Check for an existing `DESIGN.md` (or `.interface-design/system.md`) and existing tokens first so styles do not drift across sessions. If none exist, propose one minimal semantic token block (`--bg`, `--surface`, `--surface-elevated`, `--text`, `--text-muted`, `--border`, `--accent`, `--focus-ring`, plus semantic status `--success`/`--warning`/`--danger`/`--info` and radius/spacing scales) and a 3–5 line visual direction (tone, density, palette, typography) for greenfield or heavy redesigns. **Pause to ask** only when changing existing brand colors/accents or when a bold gradient/shape might be intentional branding.
2. **Noise, Border & Icon Budget**: Follow `references/slop-catalog.md` §2 as the single source of truth (1 primary accent, max 2 bordered nesting levels, no resting-card shadows, whitespace/tint over header/sidebar/card-footer dividers, avoid large/scrolling `backdrop-filter: blur(...)` or permanent `will-change`). **Never wrap heroes, step headers, individual checklist rows, stepper tabs, or FAQ items in disconnected floating bordered boxes** — unify related items into shared-hairline grids, native `<details>`, or open borderless stacks. **Zero `✨` sparkle icons, repeated decorative corner icons, or pill badges stacked above H1.**
3. **Radius Discipline**: No `rounded-full` / inflated bubble radii on cards, panels, or dialogs; reserve `rounded-full` for avatars, status dots, and compact pills/toggles (`<= 28px` height).
4. **Light + Dark Parity**: Define every semantic token for **both** modes; never hardcode `#000000`/`#FFFFFF` (`bg-black`, `text-white`) on shared surfaces, and never ship a generic lifeless monochrome `#0a0a0a`/`#141414` + `8%` white-border dark clone with zero product identity.
5. **Hierarchy, Copy, Production Honesty & Clean CSS**: 3-second scan order (`title -> primary action -> content`), clear heading scale, `tabular-nums` on metrics/tables, `60–75ch` prose cap, WCAG AA contrast in both themes (`4.5:1` body text, `3:1` large text & UI components), no emojis/sparkles as UI icons, no cliché AI copy ("Simple, transparent pricing", "...on autopilot", fake names), no repeated per-row category micro-labels in tables (use section header rows), **no dev/config leaks in UI** (`VITE_*` env var banners, `"checkout not configured"`, dead `"Currently unavailable"` buttons), and strip superseded CSS/`!important` left behind.
6. **Bespoke Native-First Components (No Generic JS Widgets)**: Always craft your own clean, lightweight components styled with the project's semantic tokens instead of dropping in generic pre-built JavaScript UI kits or JS-driven styling/layout hacks. Prefer native HTML/CSS primitives (`<dialog>`, `<details>`, `popover`, CSS Grid/Flex, container queries, `:has()`, `:focus-visible`, CSS transitions) first; add JS only when real client state, async data, or keyboard edge cases genuinely require it.
7. **One Fact, One Place (Zero Duplicate Metadata)**: Display each datum (timestamp, duration, score, status, ratio, title, count, file path) **once** per card, modal, or viewport region. Before finalizing any view, scan and strip repeated metadata pills/sub-labels (e.g., showing `25:00 - 25:38` in the header *and* `[25:00 - 25:38]` above the transcript). Repeat a fact only when it is separated across distinct tabs/views where the original is hidden.

## Workflow
1. **Inspect** existing CSS variables, theme files, Tailwind config, and component primitives.
2. **Score Baseline (`0–10`)** using `references/slop-catalog.md` (load on demand during audits).
3. **Lock Tokens & Theme Parity** — consolidate stray colors/radii into semantic Light + Dark tokens.
4. **Apply Noise, Line & Radius Diet** — flatten card soup, strip line soup, fix bubble radii, drop unmotivated glows/gradients/badges.
5. **Tighten Typography, Contrast, Copy & CSS** — fix WCAG AA contrast, `tabular-nums`, concise copy, and dead CSS/`!important`.
6. **Verify** both themes and emit the compact report below (if project has lint/build/typecheck, run and report exact output).

## Constraints & Edge Cases
- Never delete real product functionality, data, or documented brand identity.
- Existing third-party UI libraries already in the repo: override only offending tokens/styles instead of rewriting the library, and avoid adding new generic JS component libraries when a custom HTML/CSS component solves the task cleanly.
- Single-theme legacy app: map current colors to semantic tokens first, then add the complementary mode without breaking the existing one.

## Output & Gate
- Micro-trace (when standalone): `UI anti-slop: <before>-><after>/10 — tokens/parity/HTML-CSS ok`.
- **AI Slop Score**: `before -> after` (`0–10`, lower is cleaner).
- **3-Second Scan**: `(1) Primary focus`, `(2) Primary action`, `(3) Clutter removed`.
- **Changes Applied**: Tokens/Theme Parity, Noise/Line/Radius Diet, Typography/Copy/CSS Cleanup.
- **Next Handoff**: `ui-alignment-ruler` for seam/centering verification.
- *Skip standalone report when running under `ui-design-orchestrator` (merged into its final summary).*

## References
- `references/slop-catalog.md` — Full AI slop checklist, §2 noise budget, and `0–10` rubric.
- `references/design-craft.md` — Positive art direction (visual archetypes, typography character, focal composition, hand-crafted details) for greenfield UI or heavy redesigns.
- Siblings: `ui-alignment-ruler`, `ui-motion-craft`.

---
name: responsive-layout-architect
description: Architect responsive app-shells (375px-1920px+), container-query sidebars, overflow/CLS fixes, and real app wiring (no fake stubs). Use for broken mobile/tablet layouts or wiring real state/APIs; not for slop, alignment, or motion.
license: MIT
metadata:
  author: Bstack
  version: "1.3.0"
---

# Responsive Layout Architect

## Scope
- **In**: Pre-code **Viewport × App-Shell State Matrix**, container-query + `clamp()` synchronization, zero-overflow/zero-CLS structural invariants, **Real App Wiring Gate** (no dead HTML stubs), and layout-coupled engineering checklist (`references/layout-state-matrix.md`).
- **Out**: Aesthetic/theme tokens & slop removal (`ui-anti-slop`), DOM ruler seam math & screenshots (`ui-alignment-ruler`), motion (`ui-motion-craft`), unrequested backend schema overhauls.

## Core Rules
1. **Matrix Before CSS**: Draft the **Viewport × App-Shell State Matrix** (`375px` → `1920px+` × sidebar expanded/collapsed/drawer, right panel, modal) before writing layout styles.
2. **Container-Aware Synchronization (CSS Before JS)**: Put `flex: 1; width: 100%; min-width: 0; container-type: inline-size;` (or `minmax(0, 1fr)` grid track) on workspace regions so cards/tables adapt to **workspace width** when sidebars toggle—not just window width. Use `clamp()` for fluid headings/spacing, cap ultrawide content with `max-width`, and prefer pure CSS (`container queries`, `grid`, `:has()`, `<details>`) over JS resize listeners or generic JS layout widgets.
3. **Zero-Breakage, Progressive Loading & Performance Checklist**: Enforce `scrollWidth <= clientWidth`, zero clipping/overlap, and apply `references/layout-state-matrix.md` §3–§3.1 (extreme content +20–30% PT/i18n expansion, keyboard/A11y `Esc` + safe backdrop click, forms/destructive guards, image/video `preload="none"` + zero-CLS, lazy-mount/code-split heavy components, `content-visibility: auto` below the fold, pagination/virtualization at scale, GPU/blur restraint, and listener/URL cleanup).
4. **Real App Wiring Gate (No Facade Components)**: Unless the user **explicitly** requests a static mockup (`EXPLICIT-MOCK`), inspect and wire every control, list, filter, and form to real routes, hooks, stores, APIs, and types (with `loading`/`empty`/`error` states)—no hidden hardcoded mock arrays or dead buttons.
5. **Clarify Before Guessing**: If a required backend/AI integration is missing, **pause and ask** whether to (a) build/wire it now, (b) leave it guarded/disabled as `MISSING-BACKEND`, or (c) treat it as `EXPLICIT-MOCK`. If a prompt or screenshot leaves open what to keep vs. change, ask concise questions before coding.

## Workflow
1. **Discover Contracts**: Inspect existing shell, breakpoints, tokens, hooks/stores/APIs, types, routes, and permissions.
2. **Clarify Ambiguities**: Ask brief questions on missing backend/AI wiring or ambiguous screenshot requirements before coding.
3. **Draft Matrix** using `references/layout-state-matrix.md` §1.
4. **Implement Shell & Real Wiring**: Build container-aware layout (`references/layout-state-matrix.md` §2–3) and wire controls to real app data/state.
5. **Verify Structure**: Check Sidebar Toggle Test (open vs. closed), overflow, and extreme content (if no browser is available, state **static code review only**—never fabricate results). Hand off to `ui-anti-slop` → `ui-alignment-ruler` (do **not** run seam ruler math or final theme screenshots here; Stage 2 changes dividers and tokens first).

## Constraints & Edge Cases
- Never fabricate backend endpoints, API responses, or browser test results.
- Never break desktop layout while fixing mobile—re-check the full matrix after edits.
- Screenshot/reference prompts: adapt structure to the app's own shell, tokens, and data models.

## Output & Gate
- Micro-trace (when standalone): `UI layout: <states checked/static> — overflow 0, wiring <WIRED|MISSING-BACKEND|EXPLICIT-MOCK>`.
- Matrix summary (states verified or static-only note) + Sidebar Toggle Check + Extreme Content status.
- **App Wiring Table**: `Component / Control | Wired To | States | Status (WIRED / MISSING-BACKEND / EXPLICIT-MOCK)`.
- **Next Handoff**: `ui-anti-slop` → `ui-alignment-ruler` → `ui-motion-craft`.
- *Skip standalone report when running under `ui-design-orchestrator` (merged into its final summary).*

## References
- `references/layout-state-matrix.md` — Breakpoints/matrix table, safe container-query recipe, §3 engineering checklist (A11y/i18n/forms/images/loading), and §4 wiring table.
- Siblings: `ui-anti-slop`, `ui-alignment-ruler`, `ui-motion-craft`.

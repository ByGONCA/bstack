---
name: ui-alignment-ruler
description: Verify mathematical and optical UI alignment using real browser DOM measurements (getBoundingClientRect deltas), an optional temporary X-Ray ruler overlay, header/sidebar divider seam checks, Light/Dark hairline legibility, and before/after visual screenshots. Use when elements look off-center, misaligned, uneven, crooked, or when header/sidebar/card lines fail to meet cleanly—even if the user mentions "Figma rulers", "not centered", "lines don't match", or before adding animations. Do NOT use for AI slop removal (ui-anti-slop), responsive shell/wiring (responsive-layout-architect), or motion choreography (ui-motion-craft).
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# UI Alignment Ruler

## Scope
- **In**: Live browser DOM geometry checks (`X/Y` centering, shared sibling edges, spacing rhythm, icon+text baseline, header/sidebar seam sync), temporary X-Ray ruler overlay, Light/Dark hairline legibility, before/after screenshots, **Motion Gate** (`PASS`/`BLOCKED`).
- **Out**: Static de-cluttering/copy (`ui-anti-slop`), animation curves (`ui-motion-craft`), responsive matrix/container queries/app wiring (`responsive-layout-architect`), committing debug overlays to app code.

## Core Rules
1. **Measure, Never Guess**: Inspect rendered bounding boxes in Playwright or Chrome DevTools after `document.fonts.ready` (check `fontsLoaded` in report). If no live browser is available, state explicitly: **static code review only (unmeasured in browser)**—never fabricate pixel deltas.
2. **Tolerance & Optical Exceptions**: Flag unintended offsets `> 1px` (`<= 1px` passes subpixel/DPR scaling). Document intentional optical compensation (e.g., play triangles) explicitly.
3. **Seam Continuity**: Top-level header/sidebar/panel divider seams must align (`<= 1px`) and never cut awkwardly across another box.
4. **Non-Destructive Overlay**: Inject `scripts/ruler-overlay.js` from **this skill's directory** transiently at runtime (never assume it exists in the target repo; never commit it). Call `window.__bstackRulerClear()` when done.
5. **Ask Before Shared Shell Changes**: If an offset looks deliberate or fixing a seam requires altering shared header/sidebar heights across multiple pages, **ask the user first**.
6. **Motion Gate**: Do not hand off to `ui-motion-craft` while unresolved alignment deviations remain.

## Workflow
1. **Load Target** in a real browser; wait for `document.fonts.ready`.
2. **Inject & Run** `scripts/ruler-overlay.js` (read from skill folder and evaluate in page context): checks `center-vs-parent` (X & Y), `seam-bottom-match`, `shared-top-edge`, `spacing-rhythm`, and `icon-text-center`.
3. **Optional X-Ray Overlay & Screenshots**: Set `showOverlay: true` for visual guides when helpful. Capture **before/after** screenshots (Desktop + Mobile, Light + Dark where relevant) if a screenshot tool is available.
4. **Report Deviations** in a table: `Element | Check | Delta (px) | Axis / Seam | Root Cause & Fix` (flag obvious runtime CLS jumps if observed).
5. **Fix Root Cause**: Use shared height tokens, flex/grid alignment, `gap`, and `box-sizing: border-box`—avoid fragile negative-margin hacks.
6. **Re-Measure & Clear**: Run with `showOverlay: false`, confirm `0` unresolved deviations `> 1px`, verify hairline legibility in **both** Light and Dark modes, call `window.__bstackRulerClear()`, and emit Motion Gate status.

## Edge Cases
- Hidden/`0×0` elements are skipped; note which shell state was measured (e.g., sidebar expanded).
- `display: contents` parents are bypassed automatically by `ruler-overlay.js` when measuring parent boxes.

## Output & Gate
- Deviation table (empty if clean) + Light/Dark hairline status + screenshots captured (or static-only note).
- **Motion Gate**: `PASS` (ready for `ui-motion-craft`) or `BLOCKED` (list remaining items).
- *Skip standalone report when running under `ui-design-orchestrator` (merged into its final summary).*

## References
- `scripts/ruler-overlay.js` — Zero-dependency DOM measurement & temporary X-Ray overlay (inject from skill folder).
- Siblings: `ui-anti-slop`, `ui-motion-craft`.

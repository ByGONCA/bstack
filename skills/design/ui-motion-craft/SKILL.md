---
name: ui-motion-craft
description: Design 60fps compositor-only animations (transform/opacity) with shared tokens, interruptibility, reduced-motion, and Fluidity Score (0-10). Use for transitions, reveals, or micro-interactions; not for alignment or static polish.
license: MIT
metadata:
  author: Bstack
  version: "1.2.0"
---

# UI Motion Craft

## Scope
- **In**: **Product/App Mode** vs. **Marketing/Showcase Mode**, global motion tokens, attention/onboarding/reward choreography, 60fps audits, `prefers-reduced-motion`, Fluidity Score (`0–10`).
- **Out**: Centering/seam geometry (`ui-alignment-ruler` first), static slop removal (`ui-anti-slop`), responsive shell/wiring (`responsive-layout-architect`), unrequested WebGL/3D engines.

## Two Modes (Choose First — Ask If Unclear)

| Dimension | Product / App Mode | Marketing / Showcase Mode |
|---|---|---|
| **Where** | Dashboards, settings, editors, tables, daily workflows | Landing pages, heroes, onboarding, empty states, feature reveals, key CTAs |
| **Goal** | Orientation, instant feedback, zero friction | Guide attention, tell a visual story, delight/reward, drive conversion |
| **Energy** | Quiet, crisp, nearly invisible | Expressive and memorable, still tasteful (no rubbery bounce) |
| **Durations** | `--duration-fast` (`140ms`), `--duration-base` (`220ms`), `--duration-panel` (`280ms`) | Focal `--duration-story` (`460ms`), tight `--motion-stagger` (`60ms`) |
| **Scroll / CTA** | No scroll reveals; hierarchy carries CTA | Max `1–3` focal scroll reveals; subtle hover glide/sheen only (no flashing loops) |

For mixed pages (e.g., dashboard + onboarding modal), keep the shell in **Product Mode** and isolate **Marketing Mode** strictly to onboarding/success moments.

## Core Rules
1. **Motion Gate First**: Verify `ui-alignment-ruler` returned `PASS` before animating; never mask crooked geometry with motion.
2. **Need-to-Animate & Critical Judgment Test**: State each animation's job in 1 sentence (`feedback`, `spatial continuity`, `state change`, `attention guidance`, or `delight`). Ask critically: *does this clarify the UI without lagging mid/low-end hardware?* If it adds jank, slows a frequent workflow, or is pure decoration, drop it.
3. **60fps Compositor & Anti-Jank Rules**: Animate `transform` and `opacity` only (never `width`/`height`/`top`/`left`/`margin`/`padding`, and avoid animating `filter`/`blur`, `backdrop-filter`, or heavy `box-shadow` on scroll/hover). Never leave `will-change` permanently on dozens of elements (apply only while animating). Never interleave DOM reads/writes in scroll or animation handlers, use `{ passive: true }` scroll listeners, and pause off-screen loops.
4. **Shared Tokens & Faster Exits**: Reuse tokens from `references/motion-tokens-and-recipes.md`; use `var(--ease-out)` for entrances and brisk `var(--ease-in)` for exits (`~60–75%` of entrance duration).
5. **Interruptible & Bounded**: Prefer cancellable CSS transitions/springs over locked keyframes; max **1** primary focal motion per action.
6. **Reduced Motion Required**: Always honor `@media (prefers-reduced-motion: reduce)`—collapse durations, **delays/staggers**, and travel distance (`--motion-distance: 0px`) so content stays legible at frame 0.

## Workflow
1. **Check Motion Gate & Pick Mode** (if unclear between Product vs. Marketing or scroll reveals, **ask before coding**).
2. **Baseline Fluidity Score (`0–10`)** using `references/motion-tokens-and-recipes.md` (load on demand).
3. **Lock Motion Tokens** in one shared `:root` block.
4. **Implement / Trim Motion**: Product Mode → instant feedback + crisp panels/exits. Marketing Mode → `headline -> visual -> CTA` choreography, reward moments, selective story reveals, subtle CTA emphasis.
5. **Verify** rapid-click interruption, reduced-motion frame-0 legibility, and zero layout shift (if no browser is available, state static review only—never fabricate FPS claims).

## Output & Gate
- Micro-trace (when standalone): `UI motion (<Product|Marketing>): fluidity <before>-><after>/10, reduced-motion ok`.
- **Mode Selected** · **Motion Gate** · **Fluidity Score**: `before -> after` (`0–10`, higher is better).
- **Decisions**: Added, refined, or removed (with 1-line reason).
- **Checklist**: Compositor-only · no blur/shadow animation · scoped `will-change` · no layout thrash · shared tokens · faster exits · interruptible · simultaneity cap · `prefers-reduced-motion`.
- *Skip standalone report when running under `ui-design-orchestrator` (merged into its final summary).*

## References
- `references/motion-tokens-and-recipes.md` — CSS tokens, reduced-motion reset, recipes, slop checklist, and `0–10` rubric.
- Siblings: `ui-alignment-ruler` (Motion Gate), `ui-anti-slop`.

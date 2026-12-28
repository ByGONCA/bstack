# Motion Tokens, Recipes & Fluidity Rubric

Load this reference when implementing or auditing animations with `ui-motion-craft`.

## 1. Starter Global Motion Tokens (CSS)

```css
:root {
  /* Durations */
  --duration-fast: 140ms;      /* micro-interactions: hover, press, toggle */
  --duration-base: 220ms;      /* menus, dropdowns, tabs, tooltips */
  --duration-panel: 280ms;     /* drawers, sidebars, modals */
  --duration-story: 460ms;     /* marketing hero / narrative reveals only */

  /* Easing */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);     /* natural deceleration for entrances */
  --ease-in: cubic-bezier(0.4, 0, 1, 1);          /* crisp acceleration for exits */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);    /* state shifts & toggles */

  /* Travel / stagger (collapsed cleanly under reduced motion) */
  --motion-distance: 10px;
  --motion-stagger: 60ms;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-fast: 0.01ms;
    --duration-base: 0.01ms;
    --duration-panel: 0.01ms;
    --duration-story: 0.01ms;
    --motion-distance: 0px;
    --motion-stagger: 0ms;
  }

  *,
  *::before,
  *::after {
    animation-delay: 0ms !important;
    transition-delay: 0ms !important;
    scroll-behavior: auto !important;
  }
}
```

## 2. Choreography Recipes

### Product / App Mode
- **Button press**: `transform: scale(0.98)` over `var(--duration-fast)` with `var(--ease-standard)`.
- **Dropdown / popover**: Enter from `opacity: 0; transform: translateY(calc(-1 * var(--motion-distance) / 2)) scale(0.98)` (`var(--duration-base)`, `var(--ease-out)`); exit faster (`var(--duration-fast)`, `var(--ease-in)`).
- **Modal / dialog**: Subtle backdrop fade + content scale `0.97 -> 1` (`var(--duration-panel)`, `var(--ease-out)`).
- **Sidebar / panel**: Slide with `transform: translateX(...)` rather than animating `width`.

### Marketing / Showcase Mode (Attention, Storytelling & Conversion)
- **Attention Choreography (Hero)**:
  1. Primary headline settles first (`0ms` delay, crisp `translateY(var(--motion-distance)) -> 0`).
  2. Supporting visual/proof enters `var(--motion-stagger)` later.
  3. Primary CTA enters `calc(var(--motion-stagger) * 2)` later — immediate readability, total sequence `< 650ms`.
- **Controlled CTA Emphasis**: Subtle hover icon glide (`translateX(2–3px)`) or soft border/elevation shift. Avoid pulsing, shaking, or blinking loops.
- **Reward / Delight Moments**: Brief checkmark stroke or crisp scale settle (`0.92 -> 1.0`) when a user completes a meaningful action (publish, save, complete onboarding).
- **Selective Story Reveals**: Use scroll/intersection reveals only for `1–3` focal narrative anchors per page, never on every card or text block.

## 3. Broken & "AI Slop" Animation Checklist

| Issue | Why It Hurts | Fix |
|---|---|---|
| Every card fades + slides up on scroll | Textbook AI template look; exhausts reader | Remove from routine cards; keep only key narrative moments |
| Animating `width`, `height`, `top`, `left`, `margin` | Causes layout thrash and dropped frames | Switch to `transform` and `opacity` |
| Animating `filter: blur()`, `backdrop-filter`, or heavy `box-shadow` on scroll/hover | Expensive GPU repaints; lags badly on integrated/mid-range GPUs | Keep blur static (or drop it) and cross-fade `opacity` on a pre-rendered layer |
| Permanent `will-change: transform` on every card/row | Blows VRAM/layer memory and slows overall page rendering | Apply `will-change` only during active drag/transition and remove on end |
| DOM read+write interleaved in `scroll`/`requestAnimationFrame` loops | Forced synchronous layout (jank/stutter) | Use CSS transitions, `IntersectionObserver`, or `{ passive: true }` + batched reads before writes |
| Off-screen continuous animations/loops | Wastes CPU/battery even when user cannot see them | Pause animations outside viewport (`IntersectionObserver` / `animation-play-state: paused`) |
| Rubbery overshoot / bounce on serious UI | Feels toy-like and unstable | Use damped `var(--ease-out)` or calm spring |
| Exit slower than entrance (or missing exit) | UI feels sticky or abruptly broken | Make exits brisk (`~60–75%` of entrance duration); avoid unmounting React dialogs/drawers before exit finishes (or use CSS `@starting-style` + `transition-behavior: allow-discrete`) |
| Locked keyframes on hover/click | Ignores rapid user input | Use cancellable CSS transitions / spring state |
| Elements stuck at `opacity: 0` when JS fails or motion reduced | Invisible content bug | Default visible or reveal immediately under `prefers-reduced-motion` |
| 8 unrelated elements moving at once | Splits attention, visual chaos | Enforce simultaneity budget (1 primary focal motion) |

## 4. Fluidity Score Rubric (`0–10`, higher is better)

- **9–10 (Craft / Intentional)**: Right mode chosen, 60fps compositor-only, cohesive tokens, natural exits, interruptible, reduced-motion safe, clear attention flow.
- **7–8 (Good)**: Solid fundamentals; minor tuning left on durations, stagger, or exit crispness.
- **4–6 (Inconsistent / Mixed)**: Random speeds, a few layout-shifting properties, or excessive scroll/hover motion.
- **0–3 (Sloppy / Broken)**: Cheap bouncing everywhere, janky lag, missing reduced-motion, blocked clicks, or distracting looping gimmicks.

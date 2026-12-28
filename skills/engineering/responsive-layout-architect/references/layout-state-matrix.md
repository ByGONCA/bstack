# Layout State Matrix, Container Queries & Engineering Checklists

Load this reference when planning or verifying responsive shells with `responsive-layout-architect`.

## 1. Pre-Code Viewport × App-Shell State Matrix

| Region | Mobile `375px` | Tablet `768px` | Laptop `1280px` | Desktop `1440px` | Ultrawide `1920px+` |
|---|---|---|---|---|---|
| **Header** | Compact + drawer button | Standard | Standard | Standard | Shared `--header-height` |
| **Sidebar** | Hidden drawer | Icon rail / drawer | Expanded / collapsible | Expanded / collapsible | Expanded / collapsible |
| **Main Area** | 1 col, full width | 1–2 cols, tighter padding | Fluid near-full-width w/ gutters | Fluid near-full-width w/ gutters | Fluid w/ generous gutters (`max-width: 1440px–1600px` for marketing/reading, full-width for workspaces/tables; cap only prose at `60–75ch`) |
| **Right Panel** | Full-screen sheet | Overlay sheet | Overlay or docked | Docked (container-aware) | Docked |
| **Cards / Tables** | Stacked / scrollable table wrapper | 2 cols | Container-query auto | Container-query auto | Balanced grid |

## 2. Container Query & Flex Safety Recipes

```css
/* Always give container-query parents flex: 1 / width: 100% (or minmax(0, 1fr) grid track)
   because inline-size containment ignores child widths and can collapse to 0px otherwise. */
.app-shell-main {
  flex: 1;
  width: 100%;
  min-width: 0;
  container-type: inline-size;
  container-name: workspace;
}

.metric-grid {
  display: grid;
  gap: var(--space-4, 16px);
  grid-template-columns: 1fr;
}

@container workspace (min-width: 560px) {
  .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@container workspace (min-width: 900px) {
  .metric-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.page-title {
  font-size: clamp(1.25rem, 1rem + 1.2vw, 2rem);
}
```

## 3. Extreme Content, A11y, i18n, Forms & Performance Checklist

- **Extreme content & i18n**: Long single-word title/email/URL wraps or truncates without widening parent; test **+20–30% longer labels** (e.g., `"Save"` → `"Guardar alterações"`); `empty`, `loading`, `error`, and `50+` item dense states handled; Sidebar Toggle Test verified (open vs. closed).
- **Keyboard & A11y**: Touch targets `>= 44px` on mobile; visible focus ring on `Tab`; semantic heading order (`h1` → `h2`, no skipped levels for visual sizing); `aria-label` on icon-only buttons; `label`/`for` and `aria-describedby` for form inputs and inline errors; `aria-live` for dynamic status/toasts; `Esc` closes modals/drawers with focus trap and focus restored to the trigger; backdrop click-outside closes when safe (guard unsaved form edits).
- **Forms & destructive actions**: Inline field errors, submit `loading`/double-click guard, confirmation before destructive actions (e.g., delete).
- **Images & zero-CLS**: Compress/optimize images (WebP/AVIF, right-sized dimensions), `loading="lazy"` **below the fold only** (never on the LCP/hero image), reserve explicit `width`/`height` or `aspect-ratio`, match skeleton heights to settled content.
- **Video & heavy media**: Use static poster/thumbnail images in grids/lists instead of mounting dozens of active `<video>` decoders; set `preload="none"` or `"metadata"`, pause off-screen playback via `IntersectionObserver`, and revoke temporary object URLs (`URL.revokeObjectURL`).
- **Component & progressive loading**: Code-split/lazy-load heavy routes, charts, editors, and modals; mount hidden tab panels, drawers, and dialogs **on open** (not eagerly behind `display: none`); debounce expensive filters/search; avoid redundant re-renders and heavy JS libraries for trivial UI.
- **GPU/CPU & memory hygiene**: Avoid large/scrolling `backdrop-filter: blur(...)` layers, permanent `will-change`, and heavy box-shadows across dense lists. Clean up event listeners, timers, observers, `AbortController`, and subscriptions on unmount so long sessions never leak memory or degrade.

### §3.1 Choosing the Right Loading Strategy (Scale & Bottleneck Matrix)

Pick the **lightest** strategy that matches the actual bottleneck—never over-virtualize 20 items, and never mount 10,000 items eagerly:

| Strategy | Best For | Key Rule / Pitfall Guard |
|---|---|---|
| **Plain render** | `< 30–50` lightweight items | Zero overhead; keep native `Ctrl+F`, focus, and semantics |
| **`content-visibility: auto`** *(CSS-first)* | `50–1,000+` cards/sections off-screen **above and below** the viewport (CPU layout/paint bottleneck) | Browser pauses layout/paint in both directions while keeping DOM intact. **Always** pair with `contain-intrinsic-size: auto <est-height>`. **Never** apply above the fold (hurts LCP) |
| **Pagination** | Structured tables, logs, search results, dense admin lists | Default choice for data grids; predictable memory, scroll, and footer access |
| **Progressive / "Load more" / Infinite Scroll** | Exploratory media feeds or clip galleries | Cap active mounted nodes or pair with `content-visibility`/virtualization so memory never grows unbounded |
| **Bidirectional Virtualization (windowing)** | `500–10,000+` rows or heavy media galleries causing DOM/RAM/decoder bloat | Unmount items leaving **both above and below** the viewport, keep a small `overscan` (3–5 items each side) to prevent blank flashes, and preserve exact spacer/cached heights for items exiting above so scrolling **up** never jumps; native `Ctrl+F` needs custom search |
| **Lazy mount / code-split** | Modals, drawers, inactive tabs, heavy charts/editors, off-screen static sections | Load chunk/DOM on intent (open, tab switch, or `IntersectionObserver` rootMargin) with matching skeleton height |

## 4. Real App Wiring Audit Table

| Component / Control | Wired To (hook / API / store / route) | States (`loading`/`empty`/`error`) | Status (`WIRED` / `MISSING-BACKEND` / `EXPLICIT-MOCK`) |
|---|---|---|---|
| e.g. `SidebarNav` | Real router links + active route match | N/A | `WIRED` |
| e.g. `SearchInput` | `useProjectsQuery({ search })` | Yes | `WIRED` |
| e.g. `ExportButton` | Missing `/api/export` endpoint | Disabled + tooltip | `MISSING-BACKEND` |

# Positive Design Craft & Art Direction

Load this reference when building greenfield UI or doing heavy redesigns where removing AI slop alone would leave the screen clean but generic.

## 1. Pick One Visual Archetype (Before Choosing Tokens)

Choose the archetype that matches the product's real job — do not blend all four:

| Archetype | Best For | Surface & Depth | Typography Character | Spacing Rhythm |
|---|---|---|---|---|
| **Dense Workspace** | Dev tools, dashboards, admin, ops | Hairline borders (`1px`), flat subtle surface steps, zero resting shadows | Clean grotesque + crisp mono for IDs/metrics (`tabular-nums`) | Tight inside controls (`8–12px`), clear section gaps (`20–24px`) |
| **Editorial SaaS** | Marketing, product storytelling, publishing | Warm neutral canvas, generous whitespace, rare subtle dividers | Expressive display (serif or tight grotesque) + calm body | Generous vertical breathing room (`48–96px` between sections) |
| **Warm Product** | Consumer apps, collaboration, onboarding | Soft tinted surfaces, gentle elevation on interactive layers | Humanist sans, friendly weight contrast, soft radius (`10–14px`) | Balanced, open touch targets (`12–16px` inner, `24–32px` groups) |
| **Technical Docs** | APIs, knowledge bases, specs, changelogs | High-contrast neutral paper/slate, crisp code blocks, left rail | Neutral readable sans + strong mono hierarchy (`60–75ch` cap) | Predictable vertical rhythm tied to reading flow |

## 2. Typography With Character

Typography carries most of the perceived quality of a screen:
- **Pair intentionally**: Do not default blindly to `Inter`/`Roboto` when the product's archetype benefits from a distinct display face or crisp monospace pairing. Reuse project fonts when already locked.
- **Shape the scale**: Tighten display `letter-spacing` (`-0.02em` to `-0.03em`) and `line-height` (`1.05–1.15`); keep body `line-height` comfortable (`1.5–1.65`).
- **Lead with weight and ink, not boxes**: Create hierarchy with size, weight (`400` vs `600`), and ink contrast (`--text` vs `--text-muted`) before reaching for borders or badges.

## 3. Composition, Alignment & Width Discipline

- **Default to left-aligned**: Left-align page titles, section headers, and body copy by default for crisp visual anchoring and fast scanning. Reserve `text-center` strictly for rare intentional moments (a short single-line hero/CTA band, empty state, or confirmation modal) — never default-center entire pages or multi-line paragraphs.
- **One hero per viewport**: Exactly one region gets maximum contrast, scale, or primary button weight; everything else steps back visually.
- **Separate canvas width from prose measure**: Let app workspaces, grids, tables, and visual sections breathe across the viewport width with clean outer gutters (avoid trapping everything in a narrow centered `max-w-2xl`/`max-w-3xl` strip). Keep only *long-form reading prose* capped at `60–75ch`, aligned inside that wider layout.
- **Break lazy symmetry**: Avoid repeating identical centered stacks or uniform `3×3` / `3×2` floating card grids. Use intentional asymmetry (e.g., `2/3` primary work area + `1/3` context rail, or one dominant tile leading a compact bento).
- **Unify related blocks (no floating box soup)**: When multiple items belong to the same group (feature grid, pricing tiers, onboarding stepper, checklist, FAQ), connect them structurally — use a **shared `1px` hairline grid** (single outer frame + collapsed inner seams), a **single inline stepper bar**, a **native `<details>` list**, or **open borderless columns** with spacing. Never float 3–7 separate bordered rectangles with gaps between them.
- **Real data over decorative chrome**: Let real metrics, content, or real product screenshots carry the visual interest instead of filler illustrations, `✨` sparkle icons, or fake macOS wireframe frames.

## 4. Hand-Crafted Product Details

- **Actionable empty states**: Pair 1 plain-language sentence with 1 clear next action — not just a grey icon saying "No data".
- **Subtle interactive states**: Give nav items, table rows, and buttons crisp `hover`, `focus-visible`, and `active` feedback (subtle tint or ink shift, never loud color jumps).
- **Own your primitives (HTML/CSS before JS)**: Build bespoke buttons, cards, badges, tabs, disclosures, dialogs, and drawers with semantic HTML and modern CSS (`<dialog>`, `<details>`, CSS variables, container queries, `:focus-visible`) so the UI feels uniquely crafted and stays fast. Avoid dropping in generic JS component widgets or JS-driven layout/hover hacks—use minimal JS only for real state, async flows, or complex keyboard behavior.
- **Human copy**: Short, direct labels written for the user's task, free of hype words.

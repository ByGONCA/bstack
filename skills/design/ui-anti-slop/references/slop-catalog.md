# UI Anti-Slop Catalog & Scoring Rubric

Load this reference when auditing an interface with `ui-anti-slop`.

## 1. Complete AI Slop Checklist & Fixes

### A. Colors, Contrast & Lazy Effects
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Purple/blue/neon gradients everywhere | Instant generic AI template look | Solid neutral surface + 1 restrained accent |
| Glassmorphism / heavy blur without depth need | Muddy contrast, visual noise | Crisp solid surface with subtle elevation shift |
| Glows & heavy drop shadows on resting cards | Everything shouts; nothing stands out | Flat surface; shadows only on floating overlays |
| Pure `#000000` bg + `#FFFFFF` text | Harsh glare & eye strain in dark mode | Soft dark neutral (`#0B0D10`–`#14171C`) + off-white ink (`#E6E9EF`) |
| Multiple competing accent colors | Breaks brand identity & scannability | 1 brand accent + semantic status colors only |
| Lifeless `#0a0a0a`/`#141414` + `rgba(255,255,255,0.08)` monochrome dark clone | Generic "default LLM dark mode" with zero product identity | Pick an intentional visual archetype (`references/design-craft.md`) with domain-grounded surface tint, accent, and typography |
| Dark-only or broken/inverted Light mode | Unusable or broken for half of users | Semantic CSS tokens defined for **both** modes |

### B. Layout Templates, Card Soup & Line Soup
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Card inside card inside card (*card soup*) | Visual prison of nested boxes | Flatten nesting; group with spacing or 1 subtle tint |
| Disconnected floating boxes for every step, checklist item, FAQ, or hero header | Looks fragmented and un-unified ("boxes floating in empty space") | Unify into shared `1px` hairline grids, native `<details>` accordions, inline stepped bars, or open borderless lists |
| Lines dividing every header, sidebar, row, or card footer (*line soup*) | Grid cage feel, messy intersections | Use whitespace, alignment, or soft surface contrast |
| Repeated category micro-labels on every table row (`CORE STUDIO ...`, `CORE STUDIO ...`) | Visual stutter and wasted horizontal space | Use 1 clean section-header row per category group |
| `rounded-full` / inflated bubble cards | Toy-like, wastes corner space | Consistent token radius (e.g., `6px`–`12px` containers) |
| Cliché hero (eyebrow pill + giant centered H1 + 2 buttons + fake HTML wireframe mockup) | Generic landing page boilerplate | Product-specific hierarchy led by real content/action; drop eyebrow pill above H1 |
| Repetitive 3-column icon-circle or 6-card uniform bento grids | Predictable filler layout | Vary rhythm (asymmetric split or unified hairline grid) to match actual content priority |
| Cramped or uniform spacing everywhere | Zero grouping or visual rhythm | Intentional spacing scale (tight inside group, generous between groups) |

### C. Typography
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Unadjusted default font weights/tracking | Flat, lifeless hierarchy | Clear weight/size steps + tighter display tracking |
| Headings and body almost the same size | Reader cannot scan page order | Distinct scale steps (at least `1.25x` jump for key headings) |
| Full-width prose paragraphs | Hard to track across lines | Cap readable prose at `60–75ch` |
| Unaligned dashboard/table digits | Numbers jitter when comparing rows | Apply `font-variant-numeric: tabular-nums` |

### D. Copy, Badges, Icons & Fake Content
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Marketing clichés ("Revolutionize your workflow", "Simple, transparent pricing", "...on autopilot", "AI-powered") | Sounds synthetic and hollow | Concrete, plain description of what the feature actually does |
| `✨` AI sparkle icons or identical decorative corner icons repeated across cards/buttons | Instant giveaway of uninspired AI generation | Ban `✨` sparkles; use icons only where they clarify an action or distinct concept |
| Emojis used as UI icons or mismatched/tiny floating brand icons | Inconsistent across OS, amateur look | Single coherent icon set with uniform stroke weight and intentional sizing |
| Badge & pill inflation (green-dot pills above H1, `NEW`, `PRO`, `Most Popular`, `Teams` everywhere) | Devalues real status badges and adds clutter | Remove eyebrow pills above H1; show badges only for actionable, time-sensitive states |
| Fake placeholder names ("John Doe", "Acme Corp", "Lorem ipsum") | Hides layout bugs with real-length text | Realistic varied lengths (short, medium, long) |
| Duplicate metadata (same timestamp, duration, score, status, or ratio shown 2–4× in one card/view) | Clutters scan order and screams unedited assembly | **One fact, one place** — keep the clearest placement and delete redundant copies |

### E. Facade UX & Dev Leaks
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| All buttons share identical visual weight or duplicate actions side-by-side | No obvious primary action | 1 primary filled button, secondary/ghost for the rest; merge redundant CTAs |
| Dev/config state leaking into production UI (`VITE_*` env var banners, `"checkout not configured"`, dead `"Currently unavailable"` buttons) | Looks broken and unfinished to real users | Handle missing config cleanly in dev-only overlays or clear graceful UX states without exposing internal env var names |
| Mixed icon libraries / stroke widths / fake macOS traffic-light dots on web mockups | Subtle visual chaos | Single icon family, uniform size and stroke; real product UI over fake chrome |
| Happy-path-only screens | Breaks on first real user | Delegate `empty`/`loading`/`error`/overflow states to `responsive-layout-architect` |
| Unmotivated decorative animations | Distracting, cheap polish | Remove; delegate intentional motion to `ui-motion-craft` |

## 2. Noise Budget Limits (Per Viewport)

- **Brand accents**: max `1` primary accent.
- **Bordered nesting depth**: max `2` levels (and `0` disconnected boxes for checklist rows, steppers, FAQs, or hero wrappers).
- **Resting card shadows**: `0` (shadows only for floating layers: modal, popover, dropdown, toast).
- **Decorative sparkle/corner icons (`✨`)**: `0`.
- **Eyebrow/status pills stacked above H1**: `0`.
- **Dev/env-var leaks in user-facing UI**: `0`.
- **`rounded-full` usage**: strictly avatars, status dots, and compact toggle thumbs/pills (`<= 28px` height).
- **Structural dividers**: keep only where spacing/tint alone cannot clarify grouping (never inside every card footer).
- **Metadata repetition**: max `1` visible instance of each fact (timestamp, score, duration, status, ratio, count) per card/modal/visible viewport region.

## 3. AI Slop Score Rubric (`0–10`, lower is cleaner)

- **0–2 (Clean / Intentional)**: Cohesive tokens, both themes solid, minimal borders/dividers, clear hierarchy, realistic copy.
- **3–4 (Minor Drift)**: Mostly clean; a few stray borders, inconsistent radii, or minor copy/contrast issues.
- **5–6 (Noticeable Slop)**: Card soup or line soup starting to dominate, off-palette colors, missing theme parity, or cliché layout blocks.
- **7–8 (Heavy Slop)**: Generic gradient/glow/bubble aesthetic, nested bordered boxes everywhere, weak hierarchy, fake copy.
- **9–10 (Full Template Slop)**: Textbook unedited AI output across colors, layout, dividers, typography, and copy.

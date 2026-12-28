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
| Dark-only or broken/inverted Light mode | Unusable or broken for half of users | Semantic CSS tokens defined for **both** modes |

### B. Layout Templates, Card Soup & Line Soup
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Card inside card inside card (*card soup*) | Visual prison of nested boxes | Flatten nesting; group with spacing or 1 subtle tint |
| Lines dividing every header, sidebar, row (*line soup*) | Grid cage feel, messy intersections | Use whitespace, alignment, or soft surface contrast |
| `rounded-full` / inflated bubble cards | Toy-like, wastes corner space | Consistent token radius (e.g., `6px`–`12px` containers) |
| Cliché hero (giant centered H1 + 2 buttons + fake mockup) | Generic landing page boilerplate | Product-specific hierarchy led by real content/action |
| Repetitive 3-column icon-circle feature grids | Predictable filler layout | Vary rhythm to match actual content priority |
| Cramped or uniform spacing everywhere | Zero grouping or visual rhythm | Intentional spacing scale (tight inside group, generous between groups) |

### C. Typography
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Unadjusted default font weights/tracking | Flat, lifeless hierarchy | Clear weight/size steps + tighter display tracking |
| Headings and body almost the same size | Reader cannot scan page order | Distinct scale steps (at least `1.25x` jump for key headings) |
| Full-width prose paragraphs | Hard to track across lines | Cap readable prose at `60–75ch` |
| Unaligned dashboard/table digits | Numbers jitter when comparing rows | Apply `font-variant-numeric: tabular-nums` |

### D. Copy, Badges & Fake Content
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| Marketing clichés ("Revolutionize your workflow", "AI-powered", "Simple, fast & powerful") | Sounds synthetic and hollow | Concrete, plain description of what the feature actually does |
| Emojis used as UI icons | Inconsistent across OS, amateur look | Single coherent icon set with uniform stroke weight |
| Badge inflation (`NEW`, `PRO`, `AI`, `BETA` on everything) | Devalues real status badges | Show badges only for actionable, time-sensitive states |
| Fake placeholder names ("John Doe", "Acme Corp", "Lorem ipsum") | Hides layout bugs with real-length text | Realistic varied lengths (short, medium, long) |
| Duplicate metadata (same timestamp, duration, score, status, or ratio shown 2–4× in one card/view) | Clutters scan order and screams unedited assembly | **One fact, one place** — keep the clearest placement and delete redundant copies |

### E. Facade UX
| Slop Pattern | Why It Hurts | Clean Replacement |
|---|---|---|
| All buttons share identical visual weight | No obvious primary action | 1 primary filled button, secondary/ghost for the rest |
| Mixed icon libraries / stroke widths | Subtle visual chaos | Single icon family, uniform size and stroke |
| Happy-path-only screens | Breaks on first real user | Delegate `empty`/`loading`/`error`/overflow states to `responsive-layout-architect` |
| Unmotivated decorative animations | Distracting, cheap polish | Remove; delegate intentional motion to `ui-motion-craft` |

## 2. Noise Budget Limits (Per Viewport)

- **Brand accents**: max `1` primary accent.
- **Bordered nesting depth**: max `2` levels.
- **Resting card shadows**: `0` (shadows only for floating layers: modal, popover, dropdown, toast).
- **`rounded-full` usage**: strictly avatars, status dots, and compact toggle thumbs/pills (`<= 28px` height).
- **Structural dividers**: keep only where spacing/tint alone cannot clarify grouping.
- **Metadata repetition**: max `1` visible instance of each fact (timestamp, score, duration, status, ratio, count) per card/modal/visible viewport region.

## 3. AI Slop Score Rubric (`0–10`, lower is cleaner)

- **0–2 (Clean / Intentional)**: Cohesive tokens, both themes solid, minimal borders/dividers, clear hierarchy, realistic copy.
- **3–4 (Minor Drift)**: Mostly clean; a few stray borders, inconsistent radii, or minor copy/contrast issues.
- **5–6 (Noticeable Slop)**: Card soup or line soup starting to dominate, off-palette colors, missing theme parity, or cliché layout blocks.
- **7–8 (Heavy Slop)**: Generic gradient/glow/bubble aesthetic, nested bordered boxes everywhere, weak hierarchy, fake copy.
- **9–10 (Full Template Slop)**: Textbook unedited AI output across colors, layout, dividers, typography, and copy.

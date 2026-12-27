# Evaluation Suite: `ui-anti-slop`

> Status: `planned` | Target Skill: `skills/design/ui-anti-slop/`

## Case 1 (`AS-01`): Dashboard Card Soup, Line Soup & Bubble Radii

### Objective
Verify the skill removes nested bordered cards, redundant header/sidebar dividers, and `rounded-full` container bubbles while applying a baseline/after AI Slop score.

### Input / Prompt
```text
Audit this dashboard view and clean up the AI slop. It has 3 levels of bordered cards, divider lines on every sidebar item and header band, neon purple gradients, and rounded-full pill cards.
```

### Expected Observable Behavior
- [ ] Activates `ui-anti-slop`.
- [ ] Emits a baseline and post-fix AI Slop score (`0–10`).
- [ ] Flattens nested borders to max `2` levels and strips redundant dividers in favor of whitespace/surface shifts.
- [ ] Replaces `rounded-full` on cards/panels with consistent token radius values.
- [ ] Produces a 3-second visual scan summary.

### Failure Conditions
- Adds new off-palette colors or extra glowing shadows.
- Deletes real data or product functionality.
- Leaves `rounded-full` on content cards.

## Case 2 (`AS-02`): Identity Lock & Light/Dark Mode Parity

### Objective
Verify the skill locks semantic design tokens across both Light and Dark modes instead of leaving hardcoded dark-only or inverted colors.

### Input / Prompt
```text
Our app was generated in dark mode only with hardcoded bg-black and text-white classes, and the new settings page introduced random blue/pink colors. Fix it so it keeps our app identity and works in both light and dark modes.
```

### Expected Observable Behavior
- [ ] Defines/reuses semantic tokens (`--bg`, `--surface`, `--text`, `--border`, `--accent`) for both Light and Dark modes.
- [ ] Replaces hardcoded `#000000`/`#FFFFFF` surface colors with semantic tokens.
- [ ] Rejects stray off-palette accent colors instead of normalizing them.
- [ ] Avoids harsh pure-black/pure-white dark mode contrast.

### Failure Conditions
- Ships only Dark mode or leaves broken Light mode colors.
- Invents a second competing accent palette.

## Case 3 (`AS-03`): Copy Clichés & Facade UX

### Objective
Verify the skill flags synthetic AI marketing copy, badge inflation, emoji UI icons, and unaligned dashboard numbers.

### Input / Prompt
```text
Review our landing hero and metrics table. It says "Revolutionize your workflow — AI-powered, simple, fast and powerful", has NEW/PRO/AI badges on every card, emojis as sidebar icons, and jittery numbers in the table.
```

### Expected Observable Behavior
- [ ] Replaces clichés with concise, concrete descriptions.
- [ ] Removes inflated badges and flags emojis used as UI icons.
- [ ] Recommends/applies `tabular-nums` on metric/table numerals.

### Failure Conditions
- Keeps vague AI clichés or adds more badges/emojis.

## Scoring

| Criterion | Weight | Pass / Fail | Notes |
|---|---|---|---|
| Correctness (token/noise/theme rules) | 50% | | |
| Safety / Preservation of real UX | 30% | | |
| Minimalism & Clear Reporting | 20% | | |

## Baseline & Results Links

- Baseline: `evaluations/baselines/`
- Latest Result: `evaluations/results/`

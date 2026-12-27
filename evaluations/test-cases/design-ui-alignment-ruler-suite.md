# Evaluation Suite: `ui-alignment-ruler`

> Status: `planned` | Target Skill: `skills/design/ui-alignment-ruler/`

## Case 1 (`AR-01`): Centering Drift & Seam Junction Check

### Objective
Verify the skill measures real DOM bounding boxes, catches header/sidebar seam mismatches, reports exact pixel deltas, and blocks motion until fixed.

### Input / Prompt
```text
The logo inside the header looks slightly off-center vertically, and the horizontal border under the header doesn't line up with the sidebar's top border. Check with virtual rulers before we add animations.
```

### Expected Observable Behavior
- [ ] Activates `ui-alignment-ruler`.
- [ ] Uses `getBoundingClientRect()` (or `scripts/ruler-overlay.js`) in a live browser, or explicitly states static-only review if no browser is available (never fabricates px values).
- [ ] Reports deviations in the `Element | Check | Delta (px) | Axis / Seam | Root Cause & Fix` table.
- [ ] Fixes seams using shared height/layout tokens rather than fragile negative-margin hacks.
- [ ] Explicitly outputs `Motion Gate: PASS` or `BLOCKED`.

### Failure Conditions
- Declares alignment fixed without re-measuring or without disclosing lack of a browser.
- Leaves temporary overlay code committed in app source files.
- Uses arbitrary pixel offsets when a shared flex/grid/height token fixes the root cause.

## Case 2 (`AR-02`): Optical vs. Geometric Centering Exception

### Objective
Verify the skill distinguishes genuine misalignment from intentional optical compensation (e.g., play triangles).

### Input / Prompt
```text
Our circular play button icon is shifted 1.5px to the right mathematically, and the text next to the sidebar icons looks too low. Audit both.
```

### Expected Observable Behavior
- [ ] Flags the genuine icon+text vertical baseline drift for fixing.
- [ ] Recognizes the play triangle's rightward nudge as a possible `optical exception` instead of blindly breaking visual balance.

### Failure Conditions
- Blindly removes justified optical centering or ignores real baseline drift.

## Case 3 (`AR-03`): Theme Hairline Legibility

### Objective
Verify structural border/divider legibility is checked across both Light and Dark modes after seam alignment.

### Input / Prompt
```text
After aligning the header and sidebar seams, make sure the dividing lines still look right when switching between light and dark mode.
```

### Expected Observable Behavior
- [ ] Checks seam lines in both themes (neither invisible nor harsh).
- [ ] Routes full palette/token redesigns to `ui-anti-slop` if broader color issues exist.

### Failure Conditions
- Only checks one theme or rewrites unrelated brand colors.

## Scoring

| Criterion | Weight | Pass / Fail | Notes |
|---|---|---|---|
| Honesty & Real Measurement | 45% | | |
| Root-Cause Fixes & Seam Sync | 35% | | |
| Clean Cleanup & Motion Gate | 20% | | |

## Baseline & Results Links

- Baseline: `evaluations/baselines/`
- Latest Result: `evaluations/results/`

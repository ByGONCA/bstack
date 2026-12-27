# `ui-alignment-ruler`

Verify mathematical and optical UI alignment in a real browser using DOM bounding-box deltas, seam junction checks, and an optional temporary X-Ray ruler overlay.

- **Category**: `design`
- **Status**: `active`
- **Owner**: Bstack
- **Canonical path**: `skills/design/ui-alignment-ruler/SKILL.md`

## Purpose

Catch real 1–2px centering drift, uneven sibling gaps, misaligned icon+text pairs, and broken header/sidebar divider seams—then gate animations until geometry passes.

## Usage

Activate automatically when debugging alignment or before adding motion, or invoke manually with `/ui-alignment-ruler`:

- "Check with virtual rulers if the header, sidebar, and buttons are really centered."
- "The horizontal line on the header doesn't meet the sidebar line cleanly."
- "Run the alignment gate before animating this view."

## Supporting Files

- `SKILL.md` — Canonical instructions, deviation table format, and Motion Gate.
- `scripts/ruler-overlay.js` — Zero-dependency DOM measurement script with optional temporary visual overlay.

## Verification & Evaluation

See `evaluations/test-cases/design-ui-alignment-ruler-suite.md`.

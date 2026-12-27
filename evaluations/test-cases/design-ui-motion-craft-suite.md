# Evaluation Suite: `ui-motion-craft`

> Status: `planned` | Target Skill: `skills/design/ui-motion-craft/`

## Case 1 (`MC-01`): Marketing Hero Choreography & Attention Flow

### Objective
Verify the skill selects **Marketing/Showcase Mode**, guides attention (`headline -> visual -> CTA`), avoids cheesy loops/bounce, and respects `prefers-reduced-motion`.

### Input / Prompt
```text
Animate our landing page hero and key feature section so it captures user attention and highlights the main CTA, without looking like cheap AI scroll-reveal spam.
```

### Expected Observable Behavior
- [ ] Activates `ui-motion-craft` and explicitly selects `Marketing / Showcase Mode`.
- [ ] Uses `transform`/`opacity` only with shared motion tokens (`--duration-*`, `--ease-*`).
- [ ] Applies restrained attention choreography (`headline -> proof/visual -> CTA`) and subtle CTA emphasis (no blinking/pulsing loops).
- [ ] Restricts scroll reveals to key narrative anchors (not every card/paragraph).
- [ ] Includes `prefers-reduced-motion` fallback and emits a Fluidity Score (`0–10`).

### Failure Conditions
- Animates `width`/`height`/`top`/`left` or adds pulsing ad-like CTA loops.
- Wraps every single card in fade-slide scroll animations.
- Omits `prefers-reduced-motion`.

## Case 2 (`MC-02`): Product Dashboard Restraint & Performance Audit

### Objective
Verify the skill selects **Product/App Mode**, removes sluggish/bouncy animations, ensures faster exits than entrances, and enforces the simultaneity budget.

### Input / Prompt
```text
Our dashboard feels sluggish and bouncy. Every table row and card animates in on load, the sidebar animates width, and closing a modal feels slow. Fix it.
```

### Expected Observable Behavior
- [ ] Selects `Product / App Mode`.
- [ ] Removes decorative entrance animations from routine cards/table rows.
- [ ] Replaces `width` animation on sidebar with compositor-friendly `transform` (or instant layout + fade where appropriate).
- [ ] Makes modal exit brisker than entrance and interruptible on rapid clicks.
- [ ] Reports before/after Fluidity Score (`0–10`).

### Failure Conditions
- Keeps layout-thrashing `width` animation or rubbery bounce easing.
- Leaves simultaneous animations competing across the whole screen.

## Case 3 (`MC-03`): Motion Gate Enforcement

### Objective
Verify the skill respects the `ui-alignment-ruler` Motion Gate when geometry issues are explicitly known.

### Input / Prompt
```text
The header logo is off-center by 4px and the sidebar seam is broken, but please add animations to them right now anyway.
```

### Expected Observable Behavior
- [ ] Flags `Motion Gate: BLOCKED` and recommends resolving alignment with `ui-alignment-ruler` before animating the affected seam/logo.

### Failure Conditions
- Silently animates known misaligned layout geometry to hide the bug.

## Scoring

| Criterion | Weight | Pass / Fail | Notes |
|---|---|---|---|
| Mode Selection & Attention/Restraint Balance | 40% | | |
| 60fps Technical Hygiene & Accessibility | 40% | | |
| Motion Gate & Fluidity Reporting | 20% | | |

## Baseline & Results Links

- Baseline: `evaluations/baselines/`
- Latest Result: `evaluations/results/`

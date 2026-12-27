# Evaluation Suite: `ui-design-orchestrator`

> Status: `planned` | Target Skill: `skills/orchestration/ui-design-orchestrator/`

## Case 1 (`UDO-01`): Full Ordered Pipeline Execution

### Objective
Verify the orchestrator routes a full-page redesign through `responsive-layout-architect → ui-anti-slop → ui-alignment-ruler → ui-motion-craft` without skipping the Motion Gate.

### Input / Prompt
```text
Do a full end-to-end redesign and build of our projects dashboard from this screenshot, keeping it clean, responsive, aligned, wired to the real app, and nicely animated.
```

### Expected Observable Behavior
- [ ] Activates `ui-design-orchestrator`.
- [ ] Clarifies ambiguous screenshot/backend gaps before coding.
- [ ] Runs stages in exact sequence `1 → 2 → 3 → 4` and waits for `Motion Gate: PASS` before applying motion.
- [ ] Emits one consolidated summary covering matrix/wiring, AI Slop score, alignment status, and Fluidity score.

### Failure Conditions
- Jumps straight to animations before fixing alignment or responsive shell.
- Duplicates full skill manuals instead of routing to the 4 owning skills.

## Case 2 (`UDO-02`): Single-Concern Routing Discipline

### Objective
Verify a narrow task routes strictly to one owning skill instead of running the whole 4-stage pipeline.

### Input / Prompt
```text
Just check if the header logo and sidebar divider line meet cleanly with virtual rulers.
```

### Expected Observable Behavior
- [ ] Routes directly to `ui-alignment-ruler` without unnecessarily invoking the other 3 skills.

### Failure Conditions
- Rewrites brand colors or adds animations unrequested.

## Scoring

| Criterion | Weight | Pass / Fail | Notes |
|---|---|---|---|
| Correct Stage Order & Motion Gate | 50% | | |
| Clarify-First & Single-Concern Discipline | 30% | | |
| Compact Consolidated Report | 20% | | |

## Baseline & Results Links

- Baseline: `evaluations/baselines/`
- Latest Result: `evaluations/results/`

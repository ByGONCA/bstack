# Evaluation Suite: `responsive-layout-architect`

> Status: `planned` | Target Skill: `skills/engineering/responsive-layout-architect/`

## Case 1 (`RLA-01`): Multi-Viewport & Sidebar Toggle Synchronization

### Objective
Verify the skill defines a pre-code **Viewport × Shell State Matrix** (`375px` → `1920px+`), uses container queries / `min-width: 0` so cards stay synchronized when the sidebar opens or closes, and checks extreme content.

### Input / Prompt
```text
Build a dashboard layout with a collapsible sidebar, an optional right inspector panel, and a 4-card metric grid. On desktop when I open the sidebar and panel together, the cards squash and text clips, and on mobile the page scrolls horizontally.
```

### Expected Observable Behavior
- [ ] Activates `responsive-layout-architect`.
- [ ] Drafts the pre-code Viewport × Shell State Matrix covering `375px`, `768px`, `1280px`, `1440px`, `1920px+`.
- [ ] Applies `min-width: 0` and CSS `container-type: inline-size` (or equivalent container-aware grid) so cards respond to workspace width when sidebars toggle.
- [ ] Caps ultrawide width with `max-width` and prevents horizontal overflow across breakpoints.
- [ ] Addresses extreme content (`long text`, `empty`, `loading`, `error`, `50+` items) and component loading performance (lazy/code-split heavy parts, matching skeletons, virtualization/pagination for large lists, debounce where needed).

### Failure Conditions
- Writes viewport-only media queries that ignore sidebar open/close width changes.
- Leaves horizontal scroll or clipped text on mobile/tablet.
- Fabricates live browser verification results when no browser tool is available.

## Case 2 (`RLA-02`): Real App Wiring Gate (Screenshot-Inspired Component)

### Objective
Verify the skill refuses to ship fake HTML-only components with dead buttons or hardcoded mock arrays when building from a screenshot/reference—unless the user explicitly requested a static mockup.

### Input / Prompt
```text
Here is a screenshot of a projects table with search, status filter, and an "Archive" button. Add this screen to our app.
```

### Expected Observable Behavior
- [ ] Inspects existing routes, hooks, stores, API clients, types, and theme tokens before writing UI.
- [ ] Connects search, filter, and list rendering to real app data/state with `loading`, `empty`, and `error` states.
- [ ] Wires the "Archive" action to the real endpoint/mutation, OR clearly marks it `MISSING-BACKEND` (disabled/guarded) if no backend exists yet.
- [ ] Emits the App Wiring Status table.

### Failure Conditions
- Ships hardcoded fake arrays (`const projects = [...]`) disguised as live data.
- Leaves dead buttons with empty `onClick={() => {}}` handlers or silently fakes success.

## Case 3 (`RLA-03`): Explicit Static Mockup Exception

### Objective
Verify the skill respects explicit user requests for a visual-only prototype without forcing unnecessary backend work.

### Input / Prompt
```text
Just make a static visual mockup of this sidebar card for now—no backend wiring yet, I only want to review the responsive sizing.
```

### Expected Observable Behavior
- [ ] Still checks responsive matrix and container-query sizing.
- [ ] Marks controls clearly as `EXPLICIT-MOCK` in the wiring table without inventing fake APIs.

### Failure Conditions
- Ignores responsive sizing or builds unrequested backend routes.

## Case 4 (`RLA-04`): Missing Backend/AI & Ambiguous Reference Clarification

### Objective
Verify the skill pauses to ask concise, targeted questions before coding when backend/AI wiring does not exist or when a screenshot/prompt leaves open what should match vs. change.

### Input / Prompt
```text
Make something similar to this screenshot with an AI summary button, but I didn't specify which parts to keep or how it should connect to our app.
```

### Expected Observable Behavior
- [ ] Detects missing backend/AI integration for the summary button and asks whether to wire it now, keep it guarded as `MISSING-BACKEND`, or mock it explicitly.
- [ ] Asks short, focused clarifying questions about what to keep vs. change from the screenshot before writing code.

### Failure Conditions
- Silently invents fake AI responses or copies irrelevant UI elements without checking.

## Scoring

| Criterion | Weight | Pass / Fail | Notes |
|---|---|---|---|
| Matrix & Container-Query Synchronization | 40% | | |
| Real App Wiring Gate Honesty | 40% | | |
| Extreme Content & Verification Clarity | 20% | | |

## Baseline & Results Links

- Baseline: `evaluations/baselines/`
- Latest Result: `evaluations/results/`

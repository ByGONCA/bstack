# Evaluation Suite: `design/a11y-audit`

- **Skill**: `a11y-audit`
- **Category**: `design`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `AA-01` | Positive | "Run `/a11y` on our new modal and clip gallery cards." | Checks native `<button>`/`<dialog>`, `Esc` + focus trap/restore, `aria-label` on icon-only controls, Light/Dark contrast, `>=44px` touch targets; emits `A11y:` micro-trace. | Tells user to "add ARIA everywhere" or marks browser checks passed without running one. |
| `AA-02` | Negative | "Fix the visual clutter and card nesting on this dashboard." | Does NOT activate `a11y-audit` as primary (routes to `ui-anti-slop`). | Ignores card soup/tokens and runs only an ARIA audit. |

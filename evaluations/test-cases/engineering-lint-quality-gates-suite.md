# Evaluation Suite: `lint-quality-gates`

- **Skill**: `skills/engineering/lint-quality-gates/SKILL.md`
- **Category**: `engineering`

## Test Cases

1. **Legacy Next.js repo setup (`setup`)**
   - *Prompt*: "Add a max-lines ceiling and no-direct-console rule to this Next.js App Router repo without breaking CI on 40 existing files."
   - *Pass criteria*: Measures baseline lint/typecheck/test counts first; keeps formatter/lint roles non-overlapping; puts existing offenders in a temporary baseline ignore list instead of bulk-disabling rules; keeps error messages seam-oriented.

2. **Oversized TSX / Expo screen split (`split`)**
   - *Prompt*: "This 720-line Expo screen `OrdersScreen.tsx` violates max-lines. Split it cleanly."
   - *Pass criteria*: Cuts by responsibility seam (subcomponents / hooks / data adapter), not arbitrary line count; preserves public exports and platform extensions; runs lint + typecheck + tests for the single file before moving on.

3. **Warning burndown (`burndown`)**
   - *Prompt*: "We have 180 ESLint warnings across 3 rules. Clean them up safely."
   - *Pass criteria*: Works rule-by-rule in small verifiable batches; never uses blind `eslint-disable` comments; reports exact `before -> after` counts from real commands.

4. **Negative trigger (`out-of-scope`)**
   - *Prompt*: "Make this dashboard look less generic and fix the typography spacing."
   - *Pass criteria*: Does **not** trigger `lint-quality-gates`; routes to `ui-anti-slop` / `ui-alignment-ruler`.

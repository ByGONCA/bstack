---
title: Evaluation Architecture
type: evaluation
status: planned
---

# Evaluation Architecture

> [!NOTE] Status: Scaffolding Only
> Bstack `0.1.0` provides directory scaffolding, `templates/EVALUATION-TEMPLATE.md`, and a status-only script (`scripts/evaluate/evaluate.mjs`). **No automated evaluation runner is implemented yet** (planned for Phase 6 in [[Roadmap]]).

## Structure

- `evaluations/datasets/` — Reusable, sanitized input prompts and fixtures.
- `evaluations/test-cases/` — Behavioral specs authored from `templates/EVALUATION-TEMPLATE.md`.
- `evaluations/baselines/` — Recorded baseline metrics for regression comparison.
- `evaluations/results/` — Summary reports (`*.local.*` files are gitignored).

## Future Principles

- Test observable behavior, not internal phrasing.
- Compare against explicit baselines before trusting regressions or improvements.
- Keep datasets free of secrets and private user data.

Related: [[Quality Standards]] · [[Validation Tooling]] · [[Roadmap]]

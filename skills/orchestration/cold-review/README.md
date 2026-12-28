# cold-review

Explicit slash-command skill (`/cold-review`) that spawns fresh, **zero-context, read-only specialist subagents** to audit code, diffs, or artifacts cold—avoiding author bias, confirmation bias, and inherited hallucinations.

- **Category**: `orchestration`
- **Status**: `active` (`1.0.0`)
- **Evaluation Suite**: `evaluations/test-cases/orchestration-cold-review-suite.md` (planned)
- **Compatibility**: Open Agent Skills spec (`cursor`, `claude-code`, `codex`, `antigravity`). Optional `poteto-mode` kickoff hook and `diverse-panel` model routing when available.

## Files
- `SKILL.md` — Zero-context quarantine rules, blind brief template, execution procedure, and reporting contract.
- `references/specialist-lenses.md` — 5 focused read-only specialist lenses (Bugs, Errors, Security, Tests, Simplicity).

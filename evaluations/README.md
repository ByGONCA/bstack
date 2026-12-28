# Evaluations Scaffolding

This directory holds planned behavioral evaluation suites (40/40 native skills covered) and scaffolding for future automated benchmarking (Phase 6).

- `datasets/` — Reusable prompts, fixtures, and input artifacts.
- `test-cases/` — Behavioral evaluation specs written from `templates/EVALUATION-TEMPLATE.md`.
- `baselines/` — Recorded baseline scores or reference outputs.
- `harness/` — Disposable behavioral harness fixture (`boundary-fix`, `stale-handoff`, `read-only-security-review`, `reapply-setup`), evaluated with `node scripts/validate/validate-harness.mjs <copy>`.
- `results/` — Evaluation run logs and reports (volatile local files are gitignored).

Use `node scripts/evaluate/evaluate.mjs` to inspect current scaffolding status.

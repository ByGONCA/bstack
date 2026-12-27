# Evaluations Scaffolding

This directory holds the structure for future skill evaluation and benchmarking. No automated evaluation engine is implemented in the foundation phase (`0.1.0`).

- `datasets/` — Reusable prompts, fixtures, and input artifacts.
- `test-cases/` — Behavioral evaluation specs written from `templates/EVALUATION-TEMPLATE.md`.
- `baselines/` — Recorded baseline scores or reference outputs.
- `results/` — Evaluation run logs and reports (volatile local files are gitignored).

Use `node scripts/evaluate/evaluate.mjs` to inspect current scaffolding status.

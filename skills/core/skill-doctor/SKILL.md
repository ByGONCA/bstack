---
name: skill-doctor
description: Audit Bstack skill health—trigger overlap, token budget, installed host drift, explicit-only mode, and micro-trace coverage via doctor.mjs & validate.mjs. Use on /skill-eval or skill tuning.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Skill Doctor (`/skill-eval`)

## Mission

Keep a growing skill catalog **lean, conflict-free, and actually working across every host**—using deterministic checks (`doctor.mjs`, `validate.mjs`, `gen-registry.mjs --check`) before tuning any description or moving a skill in/out of `explicit_only_allowlist`.

## Scope & Boundaries

- **In scope (`core`)**: Checking installed host drift/token counts (`<repo>/scripts/doctor/doctor.mjs`), context budget & broken refs (`<repo>/scripts/validate/validate.mjs`), trigger-description overlaps, and micro-trace coverage across canonical skills.
- **Out of scope**: Editing external skills (e.g., `pstack`, `skill-creator`) or blindly rewriting working skills without measured evidence.

## Workflow

1. **Locate the Bstack repository & run deterministic health checks first**:
   - Inside the Bstack repo, run directly from `.`. When invoked from another workspace (flat global install), resolve `<bstack-repo>` from `$env:BSTACK_REPO` / `$BSTACK_REPO` or ask the user for the local clone path.
   ```powershell
   node "<bstack-repo>/scripts/doctor/doctor.mjs"
   node "<bstack-repo>/scripts/validate/validate.mjs"
   node "<bstack-repo>/scripts/sync/gen-registry.mjs" --check
   ```
2. **Audit trigger clarity & token weight**: Flag overlapping `description` triggers, missing negative boundaries (`not for ...`), or allowlist bloat pushing `explicitOnly` tokens up unnecessarily.
3. **Check micro-trace & eval coverage**: Confirm every active skill has a 1-line micro-trace and a matching suite in `evaluations/test-cases/`.
4. **Propose minimal fixes**: Suggest `--fix-explicit-only` for drift, tightening 1–2 descriptions for budget, or adding a negative trigger for overlap.
5. **Emit compact report**: Lead with 1 micro-trace (`Skill doctor: <PASS|ISSUES> (<N> skills, ~<tok>tok explicitOnly, drift=<N>)`).

## Constraints

- Never touch or rewrite external skills (`integrations/external-skills.yml`).
- Never claim a skill triggers well in live LLM runs unless an actual eval/run was executed.

## Completion Criteria

- Deterministic checks ran (exact stats reported) and micro-trace emitted.

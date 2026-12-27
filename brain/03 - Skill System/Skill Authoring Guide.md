---
title: Skill Authoring Guide
type: skill-system
status: active
---

# Skill Authoring Guide

Technical reference: `docs/SKILL-AUTHORING.md`. Standards: `core/QUALITY-STANDARDS.md`.

## Creating a New Skill

1. Pick the single owning category from [[Categories Index]].
2. Create `skills/<category>/<skill-name>/`.
3. Copy `templates/SKILL-TEMPLATE.md` to `SKILL.md` and `templates/SKILL-README-TEMPLATE.md` to `README.md`.
4. Fill in every section and remove template HTML comments.
5. Create a behavioral evaluation case from `templates/EVALUATION-TEMPLATE.md` in `evaluations/test-cases/`.
6. Run `node scripts/validate/validate.mjs`.
7. Add the skill to [[Skill Registry]] and link it from its category page.
8. Preview installation with `node scripts/install/install.mjs --platform <id> --skill <skill-name> --dry-run`.

## Updating an Existing Skill

1. Edit the canonical files under `skills/<category>/<skill-name>/` only (never edit installed platform copies as the source of truth).
2. Re-run `node scripts/validate/validate.mjs`.
3. Run `node scripts/sync/sync.mjs --platform <id> --dry-run`, then without `--dry-run`.
4. Record notable changes in `CHANGELOG.md` and [[Skill Registry]].

## Evaluating a Skill

Currently, evaluations are documented manually using `templates/EVALUATION-TEMPLATE.md`. Automated execution is planned for Phase 6 in [[Roadmap]]. See [[Evaluation Architecture]].

Related: [[What Is a Skill]] · [[Discovery and Dependencies]] · [[Validation Tooling]]

---
title: Skill Authoring Guide
type: skill-system
status: active
---

# Skill Authoring Guide

Technical reference: `docs/SKILL-AUTHORING.md`. Standards: `core/QUALITY-STANDARDS.md`.

## Setup on Another PC (Building Bstack Skills)

To author, audit, and maintain Bstack skills on a new machine:

1. **Clone the repository** (source of truth + zero-dependency validator/tests; requires Node.js >= 20):
   ```powershell
   git clone https://github.com/ByGONCA/bstack
   cd bstack
   node scripts/validate/validate.mjs
   ```
2. **Required external skill-authoring tool** (see `AGENTS.md` and [[External Integrations]]):
   ```powershell
   npx skills add anthropics/skills --skill skill-creator
   ```
   *(Use it for structure, trigger descriptions, progressive disclosure, and eval design — keep Bstack output 100% provider-agnostic.)*
3. **Install Bstack's own skills** (includes Obsidian vault skills + UI/design pipeline):
   ```powershell
   npx skills add ByGONCA/bstack
   ```
   *(Or locally from the clone: `node scripts/install/install.mjs --platform all`.)*
4. **Optional external workflow skills** (cataloged in `integrations/external-skills.yml`):
   - `poteto-mode`, `check`, `interrogate`, `audit`, `sync` (from your Poteto/pstack source; kept strictly separate from `skills/`).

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

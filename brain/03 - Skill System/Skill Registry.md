---
title: Skill Registry
type: registry
status: active
generated: scripts/sync/gen-registry.mjs
---

# Skill Registry

> Generated from canonical `skills/**/SKILL.md` frontmatter via `node scripts/sync/gen-registry.mjs`.
> Do not edit the table manually; run the generator after adding or updating a skill.

Central index of native Bstack skills. External skills (such as Poteto/pstack) are tracked separately in [[External Integrations]] and `integrations/external-skills.yml`.

## Native Skills (0)

| Skill Name | Category | Status | Version | Description | Canonical Path | Eval Case |
|---|---|---|---|---|---|---|

## How to Register a New Skill

1. Validate the skill with `node scripts/validate/validate.mjs`.
2. Run `node scripts/sync/gen-registry.mjs` to regenerate this table.
3. Add a brief link on the matching page under `brain/04 - Categories/`.

Related: [[Categories Index]] · [[Skill Authoring Guide]] · [[External Integrations]]

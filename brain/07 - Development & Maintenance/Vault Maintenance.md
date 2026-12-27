---
title: Vault Maintenance
type: maintenance
status: active
---

# Vault Maintenance

Keep this Obsidian Vault accurate, navigable, and lean.

## Rules

- Do not duplicate long technical reference files from `docs/` or `config/`. Summarize and point to the authoritative path.
- Keep `[[wikilinks]]` clean and verified by `node scripts/validate/validate.mjs`.
- Use YAML frontmatter (`title`, `type`, `status`) consistently.
- Use tags sparingly.
- Label planned features clearly so future agents never mistake plans for implemented functionality.
- Never commit `brain/.obsidian/workspace.json` or cache files (covered by `.gitignore`).

## When to Update the Brain

Review and update the relevant Brain note whenever you or an AI agent change:
- Repository **architecture** or directory layout.
- The **installation / synchronization** system or adapters.
- **Configuration** schemas (`config/*.yml`).
- **Shared standards** (`core/*.md`).

Routine minor edits to an individual skill do **not** require rewriting architecture or overview pages — update only [[Skill Registry]] (and its category page if the skill is new or retired).

## Periodic Check

After any structural change, run `node scripts/validate/validate.mjs` and confirm zero broken Obsidian links.

Related: [[Knowledge Synchronization]] · [[Development Workflow]] · [[Home]]

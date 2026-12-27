---
title: Validation Tooling
type: quality
status: active
---

# Validation Tooling

Script: `scripts/validate/validate.mjs` (zero-dependency Node.js `.mjs`).

## What It Checks

1. Required repository directories and core files exist.
2. Configuration files (`bstack.yml`, `categories.yml`, `platforms.yml`, `external-skills.yml`) parse cleanly and contain valid required fields.
3. Adapter manifests (`adapters/*/adapter.json`) parse cleanly and match `config/platforms.yml`.
4. `templates/SKILL-TEMPLATE.md` has valid Agent Skills frontmatter and required sections.
5. Any native skill under `skills/<category>/<skill-name>/` has:
   - Required `SKILL.md` file.
   - Valid YAML frontmatter (`name`, `description`, constraints on length/chars).
   - Exact match between folder name and `name`.
   - Global uniqueness across all categories (no duplicate skill names).
6. Obsidian Vault (`brain/`) internal `[[wikilinks]]` resolve to actual notes.
7. Repository doc references in `config/` and `adapters/` point to existing files.

## YAML Subset Parser Support (`scripts/lib/yaml-lite.mjs`)

- **Supported**: nested mappings, lists of scalars/mappings, quoted strings (with escapes), multiline block scalars (`|`, `|-`, `>`, `>-`), booleans, numbers, `null`/`~`, empty `[]`/`{}`, comments outside quotes.
- **Rejected explicitly**: duplicate mapping keys, tab indentation, unterminated quotes, malformed mapping lines.
- **Unsupported by design**: anchors/aliases (`&`/`*`), tags (`!!`), multi-document streams, non-empty flow collections (`[a, b]`, `{a: 1}`).

## Running It

```powershell
node scripts/validate/validate.mjs
node --test "scripts/tests/*.test.mjs"
```

Exit code `0` means no errors; non-zero means actionable errors were printed to stdout/stderr.

Related: [[Quality Standards]] · [[Evaluation Architecture]] · [[Development Workflow]]

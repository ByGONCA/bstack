---
title: Knowledge Synchronization
type: architecture
status: active
---

# Knowledge Synchronization

Bstack avoids maintaining three drifting copies of the same facts by assigning strict ownership to each layer.

## Source of Truth Hierarchy

| Layer | Location | Authoritative For |
|---|---|---|
| **1. Implementation & Config** | `config/*.yml`, `adapters/*/adapter.json`, `scripts/**/*.mjs`, `templates/*.md`, `integrations/external-skills.yml` | Exact paths, behavior, validation rules, platform support |
| **2. Technical Docs** | `core/*.md`, `docs/*.md`, `README.md`, `AGENTS.md`, `CHANGELOG.md` | Operational guides, standards, compatibility matrix |
| **3. Knowledge Brain** | `brain/` (this Obsidian Vault) | *Why* decisions were made, architecture maps, ADRs, skill registry, roadmap |

## Update Rules

- **Changed a script, config, or adapter?** Update the matching `docs/` file and `brain/` note in the same change.
- **Added or removed a category?** Update `config/categories.yml`, `skills/<category>/README.md`, `brain/04 - Categories/`, and run `validate.mjs`.
- **Authored a new skill?** Add it to `skills/<category>/<skill-name>/`, run `node scripts/sync/gen-registry.mjs` to regenerate [[Skill Registry]] and [[Categories Index]], and link it from its category page.
- **Made an architectural decision?** Add a new ADR under `brain/08 - Decisions/` and link it in [[ADR Index]].

## Detecting Outdated Documentation

1. Run `node scripts/validate/validate.mjs` to catch broken Obsidian wikilinks, missing referenced docs, and config mismatches.
2. During reviews, compare claims in `brain/` and `docs/` against actual files and executed test output.
3. Never build an overly complex auto-sync daemon; manual discipline + validation checks are sufficient at this scale.

## How Future Agents Should Consult the Brain

Before changing architecture, read [[Home]], [[System Architecture]], and [[ADR Index]]. After changing architecture, update the affected note(s) and re-run validation.

Related: [[Vault Maintenance]] · [[Development Workflow]] · [[ADR-0004 Obsidian Vault as Knowledge Brain]]

---
title: Glossary
type: reference
status: active
---

# Glossary

| Term | Definition |
|---|---|
| **Agent Skill** | A self-contained directory containing a required `SKILL.md` file (YAML frontmatter + Markdown instructions) and optional `scripts/`, `references/`, and `assets/`. |
| **Canonical Source** | The single authoritative copy of native Bstack skills under `skills/<category>/<skill-name>/`. |
| **Progressive Disclosure** | Loading only compact skill metadata (`name`, `description`) at startup and pulling full instructions into context only when triggered. |
| **Platform Adapter** | A manifest (`adapters/<platform>/adapter.json`) and docs describing where and how a specific AI environment discovers skills. |
| **Manifest (`.bstack-manifest.json`)** | JSON state file stored inside an installation destination recording SHA-256 hashes of Bstack-managed files for safe conflict detection. |
| **External Skill** | A third-party skill (e.g., from Poteto/pstack) tracked in `integrations/external-skills.yml` and kept outside `skills/`. |
| **ADR** | Architecture Decision Record documenting context, alternatives, chosen solution, consequences, and status. |
| **Knowledge Brain** | This Obsidian Vault (`brain/`) acting as Bstack's structured memory. |

Related: [[Overview]] · [[What Is a Skill]] · [[System Architecture]]

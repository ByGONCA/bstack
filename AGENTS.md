# AGENTS.md — Bstack Repository Guide

Guidance for AI agents working in this repository.

## Mission & Scope

Bstack is a multi-platform AI skills ecosystem (`0.4.0`, `active-skills` phase). Add new native skills only when explicitly requested by the owner, following the canonical structure under `skills/<category>/<skill-name>/`.

## Source of Truth Hierarchy

1. **Implementation & Config**: `config/*.yml`, `adapters/*/adapter.json`, `scripts/**/*.mjs`, `templates/*.md`, `integrations/external-skills.yml`.
2. **Technical Docs**: `core/*.md`, `docs/*.md`, `README.md`.
3. **Knowledge Brain**: `brain/` (Obsidian Vault explaining *why*, decisions, lifecycle, and roadmap).

Update the relevant doc and `brain/` page whenever you change config, adapters, scripts, or structure.

## Working Conventions

- Follow `core/PRINCIPLES.md` and `core/QUALITY-STANDARDS.md`.
- Keep scripts zero-dependency Node.js ES modules (`.mjs`) that work on Windows PowerShell 5.1, macOS, and Linux.
- Never silently overwrite user-modified destination files in install/sync scripts.
- Never rewrite, rename, delete, or merge external skills (e.g., Poteto/pstack, `anthropics/skills@skill-creator`) into `skills/`.
- **Always Use `/poteto-mode` and `/bstack-mode`:** Always apply `/poteto-mode` (from `pstack`) and `/bstack-mode` (Bstack's thin lazy-loading router) together when working in this repository — letting `/poteto-mode` own style, principles, and playbooks, and `/bstack-mode` route to the minimal Bstack skill subset (`0`, `1`, or ordered stages) so we dogfood and continuously test Bstack skills.
- **Skill Authoring Rule:** Whenever creating, editing, evaluating, or optimizing any Bstack skill in this workspace, read and apply the `skill-creator` skill (`anthropics/skills@skill-creator`, kept external) for structure, trigger descriptions, progressive disclosure, and eval design — **while keeping output 100% provider-agnostic** (open Agent Skills spec only, no vendor-specific frontmatter) so Bstack adapters (`cursor`, `claude-code`, `codex`, `antigravity`) stay compatible across all providers.
- Never commit secrets, tokens, API keys, or local `.env` files.
- Never push to GitHub without explicit owner authorization.
- Consult `brain/Home.md` and `brain/08 - Decisions/ADR Index.md` before changing the architecture.

## Verification

Run before finishing any change:

```powershell
node scripts/validate/validate.mjs
node scripts/sync/gen-registry.mjs --check
node --test "scripts/tests/*.test.mjs"
```

Report exact command results. Do not claim checks passed unless executed in the current session.

# Bstack Architecture

This document summarizes the technical architecture implemented in Bstack (`0.4.0`, `active-skills`). For deeper rationale, decision records, and diagrams, open the Obsidian Vault at `brain/Home.md`.

## Design Goals

1. **Single canonical source**: All native skills live once under `skills/<category>/<skill-name>/SKILL.md` following the open [Agent Skills specification](https://agentskills.io/specification).
2. **Multi-platform isolation**: Platform paths, modes, and limitations live in `config/platforms.yml` and `adapters/<platform>/adapter.json`, never inside canonical skill files.
3. **Safe, zero-dependency tooling**: All scripts under `scripts/` are pure Node.js ES modules (`.mjs`) requiring zero external packages and tested with `node:test`.
4. **Non-destructive sync**: Install and sync default to safe file copy, track installed hashes in `.bstack-manifest.json`, and refuse to silently overwrite user-modified destination files.
5. **External skill preservation**: Third-party skills (such as Poteto/pstack) are tracked read-only in `integrations/external-skills.yml` and never copied into `skills/`.

## Component Responsibilities

| Directory | Role | Source of Truth For |
|---|---|---|
| `core/` | Shared principles, routing rules, quality standards | Cross-skill engineering standards |
| `skills/` | Canonical skill definitions grouped by category | Native skill content |
| `templates/` | Authoring and evaluation templates | New skill & test-case shape |
| `evaluations/` | Scaffolding for future behavioral evals | Datasets, test cases, baselines, results |
| `adapters/` | Per-platform manifests and compatibility notes | Platform-specific install targets |
| `config/` | `bstack.yml`, `categories.yml`, `platforms.yml` | Machine-readable configuration |
| `scripts/` | Install, sync, validate, evaluate scaffold, tests | Automation and quality gates |
| `integrations/` | `external-skills.yml` | External skill inventory |
| `brain/` | Obsidian Vault (`Home.md` + 11 folders) | Long-term architectural memory |
| `docs/` | Repository-level technical guides | Setup, authoring, compatibility |

## Extending the Architecture

- **New skill**: Add under `skills/<category>/<skill-name>/` using `templates/SKILL-TEMPLATE.md`. No restructuring needed.
- **New category**: Add directory under `skills/<category>/` with a `README.md`, register it in `config/categories.yml`, and add a category page in `brain/04 - Categories/`.
- **New platform**: Add `adapters/<platform>/adapter.json` and `README.md`, register it in `config/platforms.yml`, verify against official docs, and update `docs/COMPATIBILITY.md` and `brain/05 - Platforms & Integrations/`.

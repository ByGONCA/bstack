---
title: Bstack Overview
type: overview
status: active
---

# Bstack Overview

## Why Bstack Exists

AI coding environments evolve rapidly, and each tool maintains its own paths, conventions, and rule formats. Without a centralized ecosystem:
- Workflows get duplicated and drift across editors.
- Valuable engineering principles stay buried in chat histories.
- Switching tools forces rewriting prompts and checklists.
- External skill collections mix silently with native Bstack standards.

## What Problem It Solves

Bstack provides:
1. A **single canonical repository** (`skills/`) using the open Agent Skills specification.
2. **Isolated platform adapters** (`adapters/` + `config/platforms.yml`) that install safely without touching canonical definitions.
3. **Zero-dependency validation and sync tooling** (`scripts/`) that work on Windows, macOS, and Linux.
4. **Long-term architectural memory** (`brain/`) explaining *why* decisions were made, not just *what* files exist.
5. **Strict separation** between native skills and external skills such as Poteto/pstack ([[External Integrations]]).

## Current Scope (`0.4.0` — `active-skills`)

Implemented:
- Repository structure, core docs, templates, config, adapters, install/sync/validate/gen-registry scripts, CI (Linux + Windows), automated `node:test` suites, external skills registry, and this Obsidian Vault.
- **30 native skills** across all 6 categories — `core/` (3), `engineering/` (10), `design/` (4), `orchestration/` (10), `security/` (1), and `product/` (2) — with planned evaluation suites for all 30 skills.

Not implemented yet (see [[Roadmap]]):
- Automated LLM skill evaluation runner (Phase 6).
- Autonomous multi-agent runtime (explicitly out of scope; Bstack provides portable skill workflows).
- Web UI or database (explicitly out of scope).

## Related Notes

- [[Home]]
- [[System Architecture]]
- [[Core Principles]]
- [[Roadmap]]

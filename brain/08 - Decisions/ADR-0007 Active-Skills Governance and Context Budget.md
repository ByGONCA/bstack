---
title: ADR-0007 Active-Skills Governance and Context Budget
type: adr
adr_id: ADR-0007
date: 2026-12-28
status: accepted
supersedes:
  - "[[ADR-0006 Foundation-Only Scope]]"
depends_on:
  - "[[ADR-0001 Open Agent Skills Format]]"
  - "[[ADR-0002 Canonical Source and Copy-First Adapters]]"
  - "[[ADR-0003 Zero-Dependency Node Scripts]]"
---

# ADR-0007: Active-Skills Governance and Context Budget

- **Decision ID**: ADR-0007
- **Date**: 2026-12-28
- **Status**: Accepted
- **Supersedes**: [[ADR-0006 Foundation-Only Scope]]

## Context
Bstack transitioned from its `0.1.0` foundation baseline to `0.4.0` (`active-skills`) with 40 native skills across all 6 categories (`core`, `engineering`, `design`, `orchestration`, `security`, `product`). At this scale, always-loaded frontmatter metadata, trigger overlaps, manual registry tables, and provider-specific flags introduce context bloat and documentation drift if left unchecked.

## Problem
How to scale Bstack's native skill catalog while keeping startup context lean, canonical skills 100% provider-agnostic, and generated brain indexes synchronized with source files.

## Chosen Solution
1. **Validator-enforced context budgets, overlap & dependency checks**: `scripts/validate/validate.mjs` enforces `<=400` char description warnings, `300`/`500` line ceilings on `SKILL.md`, local `references/`/`scripts/` and cross-skill reference checks, positive-trigger overlap detection, directed dependency cycle checks, and an always-loaded metadata ceiling (`2600` tok warn / `3400` tok hard error).
2. **Adapter-level `--explicit-only` injection (declarative allowlist)**: `scripts/install/install.mjs --explicit-only` injects `disable-model-invocation: true` only into installed copies for adapters declaring support (`cursor`, `claude-code`, `antigravity`), reading the 9-skill `explicit_only_allowlist` from `config/bstack.yml`. Canonical `skills/` stays portable, while `validate.mjs` verifies every allowlisted skill exists and reports both `alwaysLoaded` and `explicitOnly` token estimates.
3. **Deterministic generated indexes + CI gate**: `scripts/sync/gen-registry.mjs` generates both [[Skill Registry]] and [[Categories Index]] from canonical `SKILL.md` frontmatter and `config/categories.yml`, verified in CI via `--check` on both Linux and Windows.

## Consequences
- Always-loaded skill metadata stays bounded and observable on every validation run.
- Canonical skills remain portable across Cursor, Claude Code, Codex, and Antigravity.
- Registry and category counts cannot silently drift from the canonical `skills/` tree.

Related: [[ADR Index]] · [[Validation Tooling]] · [[Skill Registry]] · [[Roadmap]]

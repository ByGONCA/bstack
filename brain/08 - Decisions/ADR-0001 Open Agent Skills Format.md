---
title: ADR-0001 Open Agent Skills Format
type: adr
adr_id: ADR-0001
date: 2026-12-27
status: accepted
---

# ADR-0001: Open Agent Skills Format

- **Decision ID**: ADR-0001
- **Date**: 2026-12-27
- **Status**: Accepted

## Context
Bstack must run across Cursor, Claude Code, OpenAI Codex, and Google Antigravity without locking skills to a single vendor.

## Problem
Different platforms offer proprietary rule formats alongside skill formats. Writing vendor-specific manifests in every skill creates duplication and lock-in.

## Considered Alternatives
1. Proprietary per-platform rule files (`.cursor/rules`, etc.) as canonical source.
2. Custom Bstack JSON manifest compiled into each platform format.
3. Open [Agent Skills specification](https://agentskills.io/specification) (`<skill-name>/SKILL.md` with YAML frontmatter).

## Chosen Solution
Adopt the open Agent Skills specification as the canonical format for `skills/<category>/<skill-name>/SKILL.md`, avoiding proprietary frontmatter fields.

## Consequences
- Skills are portable across all four target platforms with minimal adapter logic.
- Progressive disclosure keeps startup context lean.
- Platform-specific flags (e.g., Claude Code's `disable-model-invocation`) are intentionally excluded from canonical skills.

Related: [[ADR Index]] · [[What Is a Skill]]

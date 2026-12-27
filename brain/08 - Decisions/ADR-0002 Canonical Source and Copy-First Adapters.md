---
title: ADR-0002 Canonical Source and Copy-First Adapters
type: adr
adr_id: ADR-0002
date: 2026-12-27
status: accepted
---

# ADR-0002: Canonical Source and Copy-First Adapters

- **Decision ID**: ADR-0002
- **Date**: 2026-12-27
- **Status**: Accepted

## Context
Target platforms discover skills in separate flat user/project directories on Windows, macOS, and Linux.

## Problem
Symlinks on Windows can require Developer Mode or Administrator privileges and can break across some tools or backups. Overwriting destination folders blindly risks destroying user edits.

## Considered Alternatives
1. Symlink-only installer.
2. Manual copy without tracking.
3. Single canonical `skills/` source + copy-first installer tracking SHA-256 hashes in `.bstack-manifest.json`, with optional opt-in symlink mode.

## Chosen Solution
Use copy-first installation with SHA-256 manifest tracking and non-destructive conflict detection. Support `--mode symlink` only as an optional advanced mode.

## Consequences
- Reliable default behavior on Windows without elevated privileges.
- Modified destination files are detected and skipped instead of overwritten.
- Users must run `sync.mjs` after updating canonical skills in copy mode.

Related: [[ADR Index]] · [[Skill Lifecycle]] · [[Platforms Overview]]

---
title: ADR-0003 Zero-Dependency Node Scripts
type: adr
adr_id: ADR-0003
date: 2026-12-27
status: accepted
---

# ADR-0003: Zero-Dependency Node Scripts

- **Decision ID**: ADR-0003
- **Date**: 2026-12-27
- **Status**: Accepted

## Context
Validation, installation, and sync scripts must run reliably on Windows PowerShell 5.1, macOS, and Linux without fragile setup steps.

## Problem
Installing third-party npm or pip packages introduces maintenance overhead, lockfiles, and supply-chain exposure for relatively straightforward file and config operations.

## Considered Alternatives
1. PowerShell-only scripts (poor cross-platform portability).
2. Python scripts requiring `PyYAML` (external dependency).
3. Zero-dependency Node.js ES modules (`.mjs`) using built-in `node:fs`, `node:path`, `node:crypto`, and `node:test`.

## Chosen Solution
Implement all scripts as zero-dependency Node.js (`.mjs`) modules verified on Node.js 24.21.0, using a small scoped YAML subset parser for `config/*.yml` and frontmatter.

## Consequences
- Runs immediately with no `npm install`.
- Built-in automated testing via `node --test`.
- Config YAML must stay within clean 2-space indented subset syntax (documented in `config/README.md`).

Related: [[ADR Index]] · [[Validation Tooling]]

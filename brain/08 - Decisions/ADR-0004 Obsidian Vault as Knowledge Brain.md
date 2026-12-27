---
title: ADR-0004 Obsidian Vault as Knowledge Brain
type: adr
adr_id: ADR-0004
date: 2026-12-27
status: accepted
---

# ADR-0004: Obsidian Vault as Knowledge Brain

- **Decision ID**: ADR-0004
- **Date**: 2026-12-27
- **Status**: Accepted

## Context
Bstack is meant to evolve long term across multiple AI sessions and tools, requiring durable memory of *why* decisions exist.

## Problem
Flat READMEs alone lose navigability as categories, ADRs, and skills grow; a database or web app adds unwarranted complexity.

## Considered Alternatives
1. Database-backed wiki / custom web app.
2. Unstructured `docs/` folder only.
3. Directly openable Markdown Obsidian Vault in `brain/` versioned in Git.

## Chosen Solution
Store the knowledge base in `brain/` as ordinary Markdown with `[[wikilinks]]`, Mermaid diagrams, minimal `app.json`, and volatile workspace state ignored in `.gitignore`.

## Consequences
- Human-navigable in Obsidian and directly readable by AI agents without tooling.
- Zero external server or database.
- Requires light discipline (and `validate.mjs` link checks) to keep aligned with implementation.

Related: [[ADR Index]] · [[Knowledge Synchronization]] · [[Vault Maintenance]]

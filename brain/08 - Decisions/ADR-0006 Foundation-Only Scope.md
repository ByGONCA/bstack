---
title: ADR-0006 Foundation-Only Scope
type: adr
adr_id: ADR-0006
date: 2026-12-27
status: superseded
superseded_by:
  - "[[ADR-0007 Active-Skills Governance and Context Budget]]"
---

# ADR-0006: Foundation-Only Scope

- **Decision ID**: ADR-0006
- **Date**: 2026-12-27
- **Status**: Superseded by [[ADR-0007 Active-Skills Governance and Context Budget]] (2026-12-28)

## Context
The owner wants to author, define, and maintain individual domain-specific skills separately after the repository infrastructure is ready.

## Problem
Shipping invented domain skills, an autonomous orchestrator, or a complex eval engine prematurely adds bloat that does not reflect the owner's actual workflows.

## Considered Alternatives
1. Populate all six categories with sample functional skills immediately.
2. Build only the foundation infrastructure, templates, adapters, validation, tests, and Obsidian Brain.

## Chosen Solution
Deliver a foundation-only release (`0.1.0`) with zero functional domain-specific skills, scaffolding for evaluations, and clear roadmap phases for future expansion.

## Consequences
- Clean slate for owner-authored skills with zero speculative clutter.
- Infrastructure is validated using fixture skills inside isolated temporary directories in automated tests.

Related: [[ADR Index]] · [[Roadmap]] · [[Skill Registry]]

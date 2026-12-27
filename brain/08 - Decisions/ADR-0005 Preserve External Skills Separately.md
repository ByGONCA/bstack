---
title: ADR-0005 Preserve External Skills Separately
type: adr
adr_id: ADR-0005
date: 2026-12-27
status: accepted
---

# ADR-0005: Preserve External Skills Separately

- **Decision ID**: ADR-0005
- **Date**: 2026-12-27
- **Status**: Accepted

## Context
The owner already has Poteto/pstack skills installed locally alongside other third-party skills.

## Problem
Copying or rewriting external skills into `skills/` blurs ownership, risks license issues, and loses upstream compatibility.

## Considered Alternatives
1. Vendor and fork Poteto/pstack inside `skills/`.
2. Ignore external skills completely.
3. Catalog external skills read-only in `integrations/external-skills.yml` while leaving them untouched.

## Chosen Solution
Track external skills in `integrations/external-skills.yml` with explicit source, local status, compatibility status, and license uncertainty markers. Never modify or merge them into `skills/`.

## Consequences
- Clean separation between native Bstack skills and external ecosystems.
- No accidental redistribution of unverified licenses.
- External skills remain intact and functional on the owner's machine.

Related: [[ADR Index]] · [[External Integrations]]

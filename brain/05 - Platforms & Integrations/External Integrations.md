---
title: External Integrations
type: integrations
status: active
---

# External Integrations

Registry file: `integrations/external-skills.yml`.

Bstack keeps external skills strictly separate from native skills under `skills/`. External skills are **never** rewritten, renamed, deleted, or merged into Bstack.

## Observed Poteto / pstack Skills

Read-only inspection of `~/.gemini/config/skills` and `~/.claude/skills` on 2026-12-27 found 18 Poteto/pstack skills installed locally, including:
- `poteto-mode`, `setup-pstack`, `architect`, `arena`, `interrogate`, `debug`, `check`, `develop`, `test`, `document`, `scope`, `sync`, `audit`, `swarm`, `how`, `why`, `reflect`, `poteto-help`.

All 18 are cataloged in `integrations/external-skills.yml` with explicit uncertainty markers (`version_or_commit: unknown-local`, `license: verify-upstream`, and compatibility status).

## Compatibility Policy

- Treat external skills as read-only dependencies.
- Verify license terms before redistributing anything.
- Note platform-specific assumptions (e.g., `setup-pstack` writes `~/.cursor/rules/pstack-models.mdc`).

Related: [[ADR-0005 Preserve External Skills Separately]] · [[Skill Registry]] · [[Platforms Overview]]

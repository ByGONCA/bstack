---
title: Codex Adapter
type: adapter
platform_id: codex
status: supported
---

# OpenAI Codex Adapter

- **Manifest**: `adapters/codex/adapter.json`
- **User skills path**: `~/.codex/skills`
- **Project skills path**: `.agents/skills` (also supports `.codex/skills`)
- **Format**: Agent Skills directory (`<skill-name>/SKILL.md`)

## Notes

- Uses progressive disclosure: loads names and descriptions at startup, full `SKILL.md` only when triggered.
- On this machine (verified 2026-12-27), `~/.codex/skills` exists with a `.system` directory; Bstack never modifies or deletes `.system`.

Related: [[Platforms Overview]] · [[System Architecture]]

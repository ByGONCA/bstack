---
title: Cursor Adapter
type: adapter
platform_id: cursor
status: supported
---

# Cursor Adapter

- **Manifest**: `adapters/cursor/adapter.json`
- **User skills path**: `~/.cursor/skills`
- **Project skills path**: `.cursor/skills`
- **Format**: Agent Skills directory (`<skill-name>/SKILL.md`)

## Notes

- Cursor automatically discovers skills from `.cursor/skills/` (and also scans `.claude/skills/` and `.codex/skills/` for cross-client compatibility).
- Supports automatic context matching and manual `/<skill-name>` invocation.
- Cursor-specific rules (`~/.cursor/rules/*.mdc`) are separate from Agent Skills and are **not** managed by this adapter.
- Verified locally on 2026-12-27: `~/.cursor/skills` exists.

Related: [[Platforms Overview]] · [[System Architecture]]

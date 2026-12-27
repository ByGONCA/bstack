---
title: Claude Code Adapter
type: adapter
platform_id: claude-code
status: supported
---

# Claude Code Adapter

- **Manifest**: `adapters/claude-code/adapter.json`
- **User skills path**: `~/.claude/skills`
- **Project skills path**: `.claude/skills`
- **Format**: Agent Skills directory (`<skill-name>/SKILL.md`)

## Notes

- Supports automatic discovery via YAML frontmatter (`name`, `description`) and manual `/<skill-name>` invocation.
- Claude Code supports an optional `disable-model-invocation` field; Bstack omits proprietary frontmatter from canonical skills to stay portable.
- Verified locally on 2026-12-27: `~/.claude/skills` exists.

Related: [[Platforms Overview]] · [[System Architecture]]

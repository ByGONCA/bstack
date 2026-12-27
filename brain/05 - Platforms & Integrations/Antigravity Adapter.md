---
title: Antigravity Adapter
type: adapter
platform_id: antigravity
status: supported
---

# Google Antigravity Adapter

- **Manifest**: `adapters/antigravity/adapter.json`
- **User skills path**: `~/.gemini/config/skills` (verified local global path)
- **Project skills path**: `.agents/skills`
- **Format**: Agent Skills directory (`<skill-name>/SKILL.md`)

## Notes

- Official docs reference `.agents/skills/` for workspace skills and `.gemini/antigravity/skills/` for legacy setups.
- Verified locally on 2026-12-27: `~/.gemini/config/skills` exists and holds active global skills, whereas `~/.gemini/antigravity/skills` does not exist.
- Users targeting another path can pass `--dest <path>` explicitly to `install.mjs` or `sync.mjs`.

Related: [[Platforms Overview]] · [[System Architecture]]

---
title: Platforms Overview
type: platforms
status: active
---

# Platforms Overview

Technical matrix: `docs/COMPATIBILITY.md`. Machine-readable source: `config/platforms.yml`.

Bstack targets four AI coding environments using isolated adapters under `adapters/`.

| Platform | Installed Version | Adapter Note | User Path | Project Path | Discovery Status |
|---|---|---|---|---|---|
| Cursor | `3.32.4` | [[Cursor Adapter]] | `~/.cursor/skills` | `.cursor/skills` | Unverified in-app |
| Claude Code | `2.1.358` | [[Claude Code Adapter]] | `~/.claude/skills` | `.claude/skills` | Unverified in-app |
| OpenAI Codex | `0.180.0` | [[Codex Adapter]] | `~/.codex/skills` | `.agents/skills` | Format verified via `.system/`; live Bstack install unverified |
| Google Antigravity | `1.6.4` (`agy`) | [[Antigravity Adapter]] | `~/.gemini/config/skills` | `.agents/skills` | Live catalog discovery verified (`~/.gemini/config/skills` & `~/.agents/skills`) |

## Shared Rules

- All adapters install flat `<dest>/<skill-name>/SKILL.md` directories.
- Copy mode is default; symlinks are opt-in (`--mode symlink`).
- Platform-specific config never enters canonical `skills/`.
- Adding a new platform never requires changing core skill files.

Related: [[System Architecture]] · [[Adding Categories and Adapters]] · [[External Integrations]]

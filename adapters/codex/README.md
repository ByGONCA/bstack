# OpenAI Codex Adapter

- **ID**: `codex`
- **User skills path**: `~/.codex/skills`
- **Project skills path**: `.agents/skills` (also supports `.codex/skills`)
- **Manifest**: `adapter.json`

Uses progressive disclosure for `SKILL.md` discovery. Bstack protects `.system` inside `~/.codex/skills` and never touches it.

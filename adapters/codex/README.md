# OpenAI Codex Adapter

- **ID**: `codex`
- **User skills path**: `~/.codex/skills`
- **Project skills path**: `.agents/skills` (also supports `.codex/skills`)
- **Manifest**: `adapter.json`

Uses progressive disclosure for `SKILL.md` discovery (manual `/<skill-name>` slash invocation is not supported: `supportsManualSlashInvocation: false`). Bstack protects `.system` inside `~/.codex/skills` and never touches it.

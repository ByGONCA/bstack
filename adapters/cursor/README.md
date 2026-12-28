# Cursor Adapter

- **ID**: `cursor`
- **User skills path**: `~/.cursor/skills`
- **Project skills path**: `.cursor/skills` (also scans `.claude/skills` and `.codex/skills`)
- **Manifest**: `adapter.json`

Cursor discovers Agent Skills by scanning `SKILL.md` frontmatter on startup and supports automatic matching, manual `/<skill-name>` invocation, and `--explicit-only` install-time `disable-model-invocation: true` injection. Cursor `.cursor/rules/*.mdc` files are separate and are not modified by Bstack.

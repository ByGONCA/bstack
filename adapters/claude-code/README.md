# Claude Code Adapter

- **ID**: `claude-code`
- **User skills path**: `~/.claude/skills`
- **Project skills path**: `.claude/skills`
- **Manifest**: `adapter.json`

Claude Code discovers `SKILL.md` files via YAML frontmatter and supports automatic matching, `/<skill-name>` manual invocation, and `--explicit-only` install-time `disable-model-invocation: true` injection.

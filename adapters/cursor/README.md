# Cursor Adapter

- **ID**: `cursor`
- **User skills path**: `~/.cursor/skills`
- **Project skills path**: `.cursor/skills`
- **Manifest**: `adapter.json`

Cursor discovers Agent Skills by scanning `SKILL.md` frontmatter on startup and supports both automatic matching and manual `/<skill-name>` invocation. Cursor `.cursor/rules/*.mdc` files are separate and are not modified by Bstack.

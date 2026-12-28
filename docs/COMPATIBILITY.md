# Platform Compatibility Matrix

Verified against official documentation and local filesystem inspection on **2026-12-27**.

## Canonical Format

All native Bstack skills follow the open [Agent Skills specification](https://agentskills.io/specification):
- Required: `<skill-name>/SKILL.md` with YAML frontmatter containing `name` and `description`.
- Optional: `license`, `compatibility`, `metadata`, `allowed-tools` (experimental).
- Optional subdirectories: `scripts/`, `references/`, `assets/`.

## Supported Platforms (Local Verification — 2026-12-27)

| Platform | ID | Installed Version | User Skills Path | Project Skills Path | Skill Discovery Status |
|---|---|---|---|---|---|
| Cursor | `cursor` | `3.32.4` | `~/.cursor/skills` | `.cursor/skills` | **Unverified in-app** (dir & binary verified; live UI discovery not tested) |
| Claude Code | `claude-code` | `2.1.358` | `~/.claude/skills` | `.claude/skills` | **Unverified in-app** (dir & binary verified; live CLI discovery not tested) |
| OpenAI Codex | `codex` | `0.180.0` | `~/.codex/skills` | `.agents/skills` (also `.codex/skills`) | **Format verified via `.system/skill-creator/SKILL.md`**; live Bstack install discovery unverified |
| Google Antigravity | `antigravity` | `1.6.4` (`agy`) | `~/.gemini/config/skills` | `.agents/skills` | **Directory discovery verified live** in active session catalog (22 native Bstack skills discovered) |

## Notes & Known Caveats

- **Flat skill directories**: Target platforms expect `<skills-root>/<skill-name>/SKILL.md` rather than `<skills-root>/<category>/<skill-name>/SKILL.md`. Bstack installers flatten the category layer during installation and enforce globally unique skill names across all categories.
- **Cursor, Claude Code & Antigravity (`--explicit-only`)**: All three support the optional `disable-model-invocation` frontmatter field. Canonical Bstack skills omit proprietary fields to remain portable; `scripts/install/install.mjs --explicit-only` injects it only into installed copies while keeping `config/bstack.yml`'s `explicit_only_allowlist` auto-invocable.
- **Cursor**: Also scans `.claude/skills` and `.codex/skills` for cross-client compatibility. Cursor-specific rules live in `.cursor/rules/*.mdc` and are separate from Agent Skills.
- **OpenAI Codex**: On this machine, `~/.codex/skills` exists with a `.system` directory; Bstack never touches `.system`.
- **Google Antigravity**: Official docs describe `.agents/skills/` for workspace skills and `.gemini/antigravity/skills/` for legacy setups. On this local machine (verified 2026-12-27), `~/.gemini/config/skills` exists and holds active global skills while `~/.gemini/antigravity/skills` does not exist. The adapter defaults to `~/.gemini/config/skills` for user scope and `.agents/skills` for project scope; both can be overridden with `--dest`.
- **Symlinks on Windows**: Creating directory symlinks may require Developer Mode or Administrator privileges. Copy mode is the default everywhere.

## Unsupported Features Detection

When `scripts/install/install.mjs` runs, it checks each skill against the target adapter manifest (`adapters/<platform>/adapter.json`), including:
- `allowed-tools` (marked experimental in Agent Skills spec — warned as potentially unsupported).
- Non-standard frontmatter keys (flagged during validation).

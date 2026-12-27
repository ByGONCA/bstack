---
title: What Is a Skill
type: skill-system
status: active
---

# What Is a Skill

An **Agent Skill** is a self-contained folder following the open [Agent Skills specification](https://agentskills.io/specification) that packages repeatable workflows, domain expertise, constraints, and optional helper resources for AI agents.

## Directory Shape

```text
<skill-name>/
├── SKILL.md       # Required: YAML frontmatter + core Markdown instructions
├── README.md      # Recommended: Human overview for Bstack
├── references/    # Optional: Heavy docs loaded on demand
├── scripts/       # Optional: Executable helper scripts
└── assets/        # Optional: Static templates, schemas, or resources
```

## Frontmatter Contract

Required fields:
- `name` — Lowercase letters, digits, hyphens; max 64 chars; matches folder name exactly.
- `description` — Non-empty, max 1024 chars; states both *what* the skill does and *when* to activate it.

Optional standard fields:
- `license` — License identifier or reference.
- `compatibility` — Max 500 chars; environment/runtime requirements.
- `metadata` — String-to-string key-value map (e.g., `author`, `version`).
- `allowed-tools` — Experimental space-separated tool list.

## Why Progressive Disclosure Matters

At session start, host tools read only `name` and `description`. The body of `SKILL.md` loads only when triggered, keeping baseline context lean even as the skill library grows.

Related: [[Skill Authoring Guide]] · [[Discovery and Dependencies]] · [[Skill Registry]] · [[ADR-0001 Open Agent Skills Format]]

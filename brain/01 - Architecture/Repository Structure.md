---
title: Repository Structure
type: architecture
status: active
---

# Repository Structure

Every directory in Bstack has a clear purpose. Empty directories are avoided; placeholder folders carry explanatory `README.md` files.

```text
bstack/
├── .github/workflows/ci.yml   # CI: validate, gen-registry --check, node:test (Linux + Windows)
├── .gitignore                 # Secrets, OS, runtime, volatile Obsidian state
├── README.md                  # Entry point & quick commands
├── AGENTS.md                  # AI agent instructions & verification gates
├── CHANGELOG.md               # Keep a Changelog + SemVer history
├── LICENSE                    # MIT License
├── core/                      # Shared standards (principles, routing, quality, arch)
├── skills/                    # Canonical source tree (6 active categories, 39 native skills)
├── templates/                 # SKILL, README, and EVALUATION templates
├── evaluations/               # Planned eval suites (39/39 skills) + datasets/baselines/results
├── adapters/                  # Isolated manifests for Cursor, Claude Code, Codex, Antigravity
├── scripts/                   # Zero-dependency Node.js (.mjs) tooling & node:test suite
│   ├── lib/                   # Shared helpers (fs-utils, yaml-lite, frontmatter, config)
│   ├── install/               # install.mjs (copy/symlink + --explicit-only)
│   ├── sync/                  # sync.mjs, gen-registry.mjs
│   ├── validate/              # validate.mjs (structure, budgets, refs, wikilinks)
│   ├── evaluate/              # evaluate.mjs (scaffolding & coverage reporter)
│   └── tests/                 # install, validate, yaml-frontmatter, obsidian-scripts tests
├── integrations/              # external-skills.yml (read-only external skills registry)
├── config/                    # bstack.yml, categories.yml, platforms.yml
├── brain/                     # Directly openable Obsidian Vault
└── docs/                      # Technical documentation synced with repo
```

## Structural Design Notes

- `scripts/lib/` centralizes filesystem hashing, path safety checks, YAML subset parsing, frontmatter parsing, and config loading so install, sync, and validate share identical rules.
- `brain/.obsidian/app.json` is committed for consistent link behavior, while volatile workspace files are gitignored.

Related: [[System Architecture]] · [[Data and Config Flow]] · [[Knowledge Synchronization]]

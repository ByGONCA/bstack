---
title: System Architecture
type: architecture
status: active
---

# System Architecture

Bstack is organized around four separated layers so skills remain portable while platform quirks stay isolated.

## High-Level Architecture

```mermaid
flowchart TD
    subgraph Repo["Bstack Git Repository (Source of Truth)"]
        CORE["core/ (Principles, Routing, Quality)"]
        SKILLS["skills/ (Canonical Category Tree)"]
        TPL["templates/ (Skill & Eval Templates)"]
        CFG["config/ (bstack, categories, platforms)"]
        ADAPT["adapters/ (Platform Manifests)"]
        SCRIPTS["scripts/ (install, sync, validate, evaluate)"]
        EXT["integrations/external-skills.yml"]
        EVAL["evaluations/ (Scaffolding)"]
        BRAIN["brain/ (Obsidian Vault)"]
    end

    CFG --> SCRIPTS
    ADAPT --> SCRIPTS
    SKILLS --> SCRIPTS
    SCRIPTS -->|"Safe copy / optional symlink"| CURSOR["Cursor (~/.cursor/skills)"]
    SCRIPTS -->|"Safe copy / optional symlink"| CLAUDE["Claude Code (~/.claude/skills)"]
    SCRIPTS -->|"Safe copy / optional symlink"| CODEX["OpenAI Codex (~/.codex/skills)"]
    SCRIPTS -->|"Safe copy / optional symlink"| AGY["Antigravity (~/.gemini/config/skills)"]
    EXT -.->|"Read-only inventory"| BRAIN
    CORE --> BRAIN
    TPL --> SKILLS
```

## Platform Compatibility Model

```mermaid
flowchart LR
    CANON["Canonical Skill: skills/<category>/<skill-name>/SKILL.md"]
    VALID["validate.mjs (Checks spec, uniqueness, links)"]
    FLAT["Installer Flattens Category Layer"]

    CANON --> VALID --> FLAT
    FLAT --> C1["Cursor: .cursor/skills/<skill-name>/"]
    FLAT --> C2["Claude Code: .claude/skills/<skill-name>/"]
    FLAT --> C3["Codex: ~/.codex/skills or .agents/skills/<skill-name>/"]
    FLAT --> C4["Antigravity: ~/.gemini/config/skills or .agents/skills/<skill-name>/"]
```

## Why This Separation Works

- **No duplication**: Updating a canonical skill updates all platforms on the next `sync.mjs` run.
- **No lock-in**: Adding a new platform requires only a new adapter manifest and `config/platforms.yml` entry.
- **Safe installs**: Copy-first installation with SHA-256 baseline tracking prevents silent overwrites of local edits.
- **Zero dependencies**: Scripts run with built-in Node.js modules only, reducing breakage and supply-chain risk.

## Related Notes

- [[Repository Structure]]
- [[Skill Lifecycle]]
- [[Data and Config Flow]]
- [[Platforms Overview]]
- [[Knowledge Synchronization]]

---
title: Core Principles
type: principles
status: active
---

# Core Principles

The authoritative source file for shared engineering standards is `core/PRINCIPLES.md`. This note summarizes how those principles shape Bstack itself.

| Principle | How Bstack Applies It |
|---|---|
| Evidence over assumptions | Platform paths verified against official docs and local filesystem before writing adapters. |
| Root causes over superficial fixes | Validation parses config and frontmatter directly rather than silencing warnings. |
| Behavioral testing over implementation testing | `node:test` suites test observable install, sync, conflict, and validation outcomes. |
| Minimal and deliberate changes | Zero-dependency `.mjs` scripts; no database, web UI, or premature orchestrator. |
| Security by default | `.gitignore` blocks secrets; installers never delete user files or silently overwrite local edits. |
| Explicit uncertainty | Unverified upstream licenses/versions are marked explicitly in `external-skills.yml`. |
| Reproducible verification | Every claim is backed by runnable commands (`validate.mjs`, `node --test`). |
| Context preservation | Agent Skills progressive disclosure keeps discovery metadata compact. |
| Efficient agent & token use | Direct execution for simple tasks; clear boundaries for future delegation. |
| No fabricated success claims | Planned capabilities are labeled `planned`, never `complete`. |

Related: [[Quality Standards]] · [[System Architecture]] · [[ADR-0006 Foundation-Only Scope]]

---
title: Obsidian Vault README
type: guide
status: active
---

# Bstack Obsidian Vault (`brain/`)

This directory is a self-contained Obsidian Vault and the human-readable knowledge interface for Bstack.

## Opening in Obsidian

1. Launch Obsidian.
2. Select **Open folder as vault**.
3. Choose `<repo-root>/brain`.
4. Open [[Home]] as your starting dashboard.

## Conventions

- Ordinary Markdown with Obsidian `[[wikilinks]]` using shortest unambiguous note names.
- YAML frontmatter on every note for light metadata (`title`, `type`, `status`).
- Minimal tags to keep the graph clean.
- Local workspace files (`workspace.json`, `cache`, etc.) are ignored in `.gitignore`; `app.json` is versioned.
- Source-of-truth boundaries are defined in [[Knowledge Synchronization]].

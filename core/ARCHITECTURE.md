# Bstack Core Architecture

For the broader narrative and diagrams, see `docs/ARCHITECTURE.md` and `brain/01 - Architecture/System Architecture.md`.

## Architectural Model

Bstack separates four concerns:

1. **Canonical Definitions (`skills/`, `templates/`, `core/`)** — Platform-independent source of truth following the open Agent Skills specification.
2. **Configuration & Registry (`config/`, `integrations/`)** — Declarative definitions of categories, platforms, paths, and external skills.
3. **Adapters & Tooling (`adapters/`, `scripts/`)** — Zero-dependency Node.js scripts that install, synchronize, validate, and scaffold evaluations without mutating canonical files.
4. **Knowledge Brain (`brain/`)** — Obsidian Vault serving as the long-term architectural memory, decision log, category map, and roadmap.

## Source of Truth Rules

- **Technical implementation**: `config/`, `adapters/`, `scripts/`, `templates/`, `integrations/`.
- **Human-facing docs**: `core/`, `docs/`, `README.md`.
- **Long-term knowledge**: `brain/`.

Changes to configuration, adapters, or scripts must be reflected in the corresponding `docs/` and `brain/` pages.

## Key Constraints in Foundation (`0.1.0`)

- Copy-first installation (symlinks optional and opt-in).
- Safe conflict handling: modified destination files are flagged and skipped, never silently overwritten.
- No autonomous orchestrator.
- No database or web UI.
- External skills (such as Poteto/pstack) are registered in `integrations/external-skills.yml` and never copied or rewritten into `skills/`.

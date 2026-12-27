# Canonical Skills Directory

`skills/` is the single source of truth for all native Bstack skills.

Current version (`0.4.0`) contains **7 native skills** across `engineering/` (5), `design/` (1), and `orchestration/` (1). Empty category directories (`core/`, `security/`, `product/`) contain only their scope README until skills are authored using `templates/SKILL-TEMPLATE.md`.

## Categories

- `core/` — Shared capabilities and future system-level orchestration.
- `engineering/` — Software architecture, debugging, implementation, testing, performance, and reliability.
- `orchestration/` — Multi-agent coordination, model selection, delegation, parallel execution, and workflow management.
- `design/` — UI/UX, visual consistency, design systems, accessibility, and interface evaluation.
- `security/` — Security reviews, threat analysis, secure coding, secrets management, and vulnerability assessment.
- `product/` — Product strategy, requirements, prioritization, user experience, and product validation.

## Adding a Skill

Follow `docs/SKILL-AUTHORING.md` and run `node scripts/validate/validate.mjs` before installing.

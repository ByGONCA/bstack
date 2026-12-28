# Canonical Skills Directory

`skills/` is the single source of truth for all native Bstack skills.

Current version (`0.4.0`) contains **22 native skills** across `core/` (2), `engineering/` (7), `design/` (4), and `orchestration/` (9). Empty category directories (`security/`, `product/`) contain only their scope README until skills are authored using `templates/SKILL-TEMPLATE.md`.

## Categories

- `core/` — Shared capabilities and future system-level orchestration.
- `engineering/` — Software architecture, debugging, implementation, testing, performance, and reliability.
- `orchestration/` — Multi-agent coordination, model selection, delegation, parallel execution, and workflow management.
- `design/` — UI/UX, visual consistency, design systems, accessibility, and interface evaluation.
- `security/` — Security reviews, threat analysis, secure coding, secrets management, and vulnerability assessment.
- `product/` — Product strategy, requirements, prioritization, user experience, and product validation.

## Adding a Skill

Follow `docs/SKILL-AUTHORING.md` and run `node scripts/validate/validate.mjs` before installing.

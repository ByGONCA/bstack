# Bstack Routing Architecture

This document defines how Bstack skills are organized, discovered, activated, and composed. Bstack uses thin, opt-in router skills (`/bstack-mode`, `obsidian-orchestrator`, `ui-design-orchestrator`, `/ship-guard`) rather than an autonomous background runtime.

## 1. Category Ownership

Each skill belongs to exactly one official category under `skills/<category>/<skill-name>/`:

| Category | Primary Ownership |
|---|---|
| `core` | Shared capabilities and future system-level orchestration |
| `engineering` | Architecture, debugging, implementation, testing, performance, reliability |
| `orchestration` | Multi-agent coordination, model selection, delegation, parallel workflows |
| `design` | UI/UX, visual consistency, design systems, accessibility, interface evaluation |
| `security` | Security reviews, threat analysis, secure coding, secrets, vulnerability checks |
| `product` | Product strategy, requirements, prioritization, UX strategy, validation |

If a skill appears to span two categories, assign it to the category owning its **primary outcome** and reference the secondary category in its documentation.

## 2. Skill Discovery

Compliant with the [Agent Skills specification](https://agentskills.io/specification):

1. Host platforms scan configured skill directories at session start.
2. Only compact YAML frontmatter (`name`, `description`) is indexed up front.
3. Full `SKILL.md` instructions load on demand when activated (progressive disclosure).

In Bstack, canonical skill names must be **globally unique across all categories** so flat platform installation directories (such as `.cursor/skills/<skill-name>/`) never collide.

## 3. Activation Criteria

Every skill's `description` field should state both:
- **What** the skill does.
- **When** an agent should invoke it (triggers, file types, or task shapes).

Explicit user invocation (for example `/<skill-name>`) takes priority over implicit matching where the host platform supports it.

## 4. Conflicts Between Skills

Conflicts occur when two skills:
- Match the same user intent with overlapping trigger phrases.
- Give contradictory instructions for the same artifact.
- Claim ownership of the same file or workflow step.

Prevention:
- Keep descriptions specific with clear scope boundaries and non-goals.
- Document known overlaps in the skill's `Scope` and `Constraints` sections.
- Run `node scripts/validate/validate.mjs` to catch duplicate skill names immediately.

## 5. Skill Dependencies

When a skill relies on another skill, script, or tool:
- Declare the dependency explicitly in `SKILL.md` under `References` or `Constraints` (and optionally `compatibility` for runtime/tool requirements).
- Keep dependencies shallow and acyclic.
- Never silently assume an external skill (such as Poteto/pstack) is installed unless the skill states how to proceed when it is absent.

## 6. Multi-Skill Execution

When a request legitimately requires multiple skills (for example, `engineering` + `security`):
1. Identify the primary skill owning the deliverable.
2. Apply secondary skills as bounded reviews or checklists rather than rewriting the primary workflow.
3. Surface any contradiction between skills explicitly instead of silently dropping a rule.

## 7. Priority and Conflict Resolution

When instructions conflict, resolve in this order:
1. Explicit user instructions for the current task.
2. Repository-level safety and security constraints (including `AGENTS.md` and `core/PRINCIPLES.md`).
3. Primary skill explicitly invoked by the user.
4. Automatically activated specialist skill matching the narrowest scope.
5. General/fallback skill.

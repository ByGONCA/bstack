---
title: Bstack Brain — AI Skills Knowledge Base
type: dashboard
status: active
updated: 2026-12-28
---

# Bstack Brain — AI Skills Knowledge Base

Welcome to the Obsidian Vault and long-term architectural memory of **Bstack**, a public, open-source, multi-platform AI skills ecosystem built on the open Agent Skills specification (`https://github.com/ByGONCA/bstack`).

> [!IMPORTANT] Current Phase: Active Skills (`0.4.0`)
> Foundation is complete and **39 native skills** are implemented across all 6 categories — `core/` (4), `engineering/` (15), `design/` (5), `orchestration/` (10), `security/` (2), and `product/` (3) — routed lazily through `/bstack-mode` (`~517 tok` with 9 allowlisted skills in `--explicit-only` mode). Status labels below distinguish **Implemented**, **Partially Verified**, **Planned**, and **Unverified** items.

## Mission

Give the owner a single, platform-independent, versioned source of truth for reusable AI agent skills, engineering standards, evaluation cases, and architectural decisions — usable across Cursor, Claude Code, OpenAI Codex, and Google Antigravity without locking into one provider.

## At a Glance

| Area | Status | Details |
|---|---|---|
| Phase | **Implemented** | Active Skills (`0.4.0`) |
| Canonical Skill Format | **Implemented** | Agent Skills spec (`SKILL.md` + hardened YAML subset parser) |
| Official Categories | **Implemented** | 6 (`core`, `engineering`, `orchestration`, `design`, `security`, `product`) |
| Native Functional Skills | **Implemented** | 39 across all 6 categories: `core/` (4), `engineering/` (15), `design/` (5), `orchestration/` (10), `security/` (2), `product/` (3) (see [[Skill Registry]]) |
| Install / Sync / Validate Scripts | **Implemented** | Zero-dependency Node.js (`.mjs`), tested via `node:test` |
| Platform Discovery | **Partially Verified** | Antigravity live catalog verified; Codex format verified via `.system/`; Cursor & Claude Code unverified in-app |
| External Skills Registry | **Implemented (read-only)** | 18 observed Poteto/pstack skills documented separately |
| Evaluation Engine | **Planned** | Scaffolding only (`evaluations/` + status reporter); runner planned for Phase 6 |

## Quick Navigation

- **Start Here**: [[Overview]] · [[Glossary]] · [[README|Vault README]]
- **Architecture**: [[System Architecture]] · [[Repository Structure]] · [[Skill Lifecycle]] · [[Data and Config Flow]] · [[Knowledge Synchronization]]
- **Principles**: [[Core Principles]]
- **Skill System**: [[What Is a Skill]] · [[Skill Authoring Guide]] · [[Skill Registry]] · [[Discovery and Dependencies]]
- **Categories**: [[Categories Index]] · [[Core]] · [[Engineering]] · [[Orchestration]] · [[Design]] · [[Security]] · [[Product]]
- **Platforms & External**: [[Platforms Overview]] · [[Cursor Adapter]] · [[Claude Code Adapter]] · [[Codex Adapter]] · [[Antigravity Adapter]] · [[External Integrations]]
- **Quality & Evals**: [[Quality Standards]] · [[Validation Tooling]] · [[Evaluation Architecture]]
- **Maintenance**: [[Development Workflow]] · [[Adding Categories and Adapters]] · [[Vault Maintenance]] · [[Versioning and Releases]]
- **Decisions**: [[ADR Index]]
- **Roadmap**: [[Roadmap]]
- **References**: [[References]]

## Key Architectural Decisions

- [[ADR-0001 Open Agent Skills Format]] — Accepted (foundation baseline)
- [[ADR-0002 Canonical Source and Copy-First Adapters]] — Accepted (foundation baseline)
- [[ADR-0003 Zero-Dependency Node Scripts]] — Accepted (foundation baseline)
- [[ADR-0004 Obsidian Vault as Knowledge Brain]] — Accepted (foundation baseline)
- [[ADR-0005 Preserve External Skills Separately]] — Accepted (foundation baseline)
- [[ADR-0006 Foundation-Only Scope]] — Superseded (foundation baseline)
- [[ADR-0007 Active-Skills Governance and Context Budget]] — Accepted (active-skills governance, budgets, `--explicit-only`, generated indexes)

## Next Step

Run live A/B behavioral evaluations against the planned suites in `evaluations/test-cases/` (or install all 39 skills globally via `node scripts/install/install.mjs --platform all --explicit-only` or `npx skills add ByGONCA/bstack -g`).

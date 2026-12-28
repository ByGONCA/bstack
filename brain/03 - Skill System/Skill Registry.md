---
title: Skill Registry
type: registry
status: active
---

# Skill Registry

Central index of native Bstack skills. External skills (such as Poteto/pstack) are tracked separately in [[External Integrations]] and `integrations/external-skills.yml`.

## Native Skills

| Skill Name | Category | Status | Version | Description | Canonical Path | Eval Case |
|---|---|---|---|---|---|---|
| `obsidian-vault-architect` | `engineering` | active | `1.1.0` | Structural governance, routing, L0–L3 context design, Hybrid Graph, Global/Project isolation | `skills/engineering/obsidian-vault-architect/` | `evaluations/test-cases/engineering-obsidian-vault-architect-va-01.md` .. `va-12.md` |
| `obsidian-knowledge-extractor` | `engineering` | active | `1.0.0` | Extracts durable knowledge from completed tasks with provenance and minimal file creation | `skills/engineering/obsidian-knowledge-extractor/` | `evaluations/test-cases/engineering-obsidian-knowledge-extractor-suite.md` |
| `obsidian-context-engineering` | `engineering` | active | `1.0.0` | Progressive L0–L3 retrieval, freshness/conflict checks, and compact Context Brief | `skills/engineering/obsidian-context-engineering/` | `evaluations/test-cases/engineering-obsidian-context-engineering-suite.md` |
| `obsidian-graph-engine` | `engineering` | active | `1.0.0` | Semantic wikilinks, typed YAML edges, dependency/impact analysis, and maps | `skills/engineering/obsidian-graph-engine/` | `evaluations/test-cases/engineering-obsidian-graph-engine-suite.md` |
| `obsidian-design-system` | `design` | active | `1.0.0` | Human-first, native-first Obsidian document layouts, tables, Mermaid, and callouts | `skills/design/obsidian-design-system/` | `evaluations/test-cases/design-obsidian-design-system-suite.md` |
| `ui-anti-slop` | `design` | active | `1.0.0` | Strips AI UI slop, locks semantic tokens, noise/line/radius budgets, Light/Dark parity | `skills/design/ui-anti-slop/` | `evaluations/test-cases/design-ui-anti-slop-suite.md` |
| `ui-alignment-ruler` | `design` | active | `1.0.0` | Browser DOM centering deltas, header/sidebar seam checks, X-Ray ruler overlay, Motion Gate | `skills/design/ui-alignment-ruler/` | `evaluations/test-cases/design-ui-alignment-ruler-suite.md` |
| `ui-motion-craft` | `design` | active | `1.0.0` | Product & Marketing motion modes, 60fps tokens, attention choreography, Fluidity Score, reduced motion | `skills/design/ui-motion-craft/` | `evaluations/test-cases/design-ui-motion-craft-suite.md` |
| `obsidian-vault-auditor` | `engineering` | active | `1.0.0` | Independent 7-dimension audit, severity ranking, and post-change verification | `skills/engineering/obsidian-vault-auditor/` | `evaluations/test-cases/engineering-obsidian-vault-auditor-suite.md` |
| `responsive-layout-architect` | `engineering` | active | `1.0.0` | Multi-viewport matrix, container-query sidebar sync, extreme content, Real App Wiring Gate | `skills/engineering/responsive-layout-architect/` | `evaluations/test-cases/engineering-responsive-layout-architect-suite.md` |
| `ui-design-orchestrator` | `orchestration` | active | `1.0.0` | Routes the 4-stage UI pipeline with clarify-first, wiring, and Motion gates | `skills/orchestration/ui-design-orchestrator/` | `evaluations/test-cases/orchestration-ui-design-orchestrator-suite.md` |
| `obsidian-orchestrator` | `orchestration` | active | `1.0.0` | Routes multi-step Obsidian workflows across the 6 specialized skills with shared handoffs | `skills/orchestration/obsidian-orchestrator/` | `evaluations/test-cases/orchestration-obsidian-orchestrator-suite.md` |
| `subagent-designer` | `orchestration` | active | `1.0.0` | Designs reusable subagent blueprints, standalone delegation briefs, and audits agent specs/briefs (optional `poteto-mode` hook) | `skills/orchestration/subagent-designer/` | `evaluations/test-cases/orchestration-subagent-designer-suite.md` |
| `workflow-architect` | `orchestration` | active | `1.0.0` | Designs and optimizes lean execution DAGs, execution tiers, gates, and compact handoffs (complements `poteto-mode` playbooks & `swarm`) | `skills/orchestration/workflow-architect/` | `evaluations/test-cases/orchestration-workflow-architect-suite.md` |
| `context-handoff` | `orchestration` | active | `1.0.0` | Compresses active state into compact handoff packets and resumes with targeted drift checks across sessions, workers, and stages | `skills/orchestration/context-handoff/` | `evaluations/test-cases/orchestration-context-handoff-suite.md` |
| `model-routing` | `orchestration` | active | `1.0.0` | Routes tasks and subagents to the cheapest capability tier (`light`/`standard`/`heavy`/`diverse-panel`) with quality gates and escalation rules | `skills/orchestration/model-routing/` | `evaluations/test-cases/orchestration-model-routing-suite.md` |
| `cold-review` | `orchestration` | active | `1.0.0` | Spawns fresh, zero-context, read-only specialist reviewers (`/cold-review`) to hunt bugs, errors, security flaws, weak tests, and bloat without author bias | `skills/orchestration/cold-review/` | `evaluations/test-cases/orchestration-cold-review-suite.md` |
| `backend-verify` | `engineering` | active | `1.0.0` | Exercises backend APIs, workers, queries, and persistence across 6 real dimensions with a `PROVEN` / `MOCKED` / `UNVERIFIED` matrix (`/backend-verify`) | `skills/engineering/backend-verify/` | `evaluations/test-cases/engineering-backend-verify-suite.md` |
| `worktree-merge-curator` | `orchestration` | active | `1.0.0` | Inspects parallel Git worktrees, maps overlaps, curates best hunks, integrates safely, and verifies semantic conflicts (`/merge-worktrees`) | `skills/orchestration/worktree-merge-curator/` | `evaluations/test-cases/orchestration-worktree-merge-curator-suite.md` |
| `ship-guard` | `orchestration` | active | `1.0.0` | Parent slash-command gate (`/ship-guard` `quick`/`full`) composing merge curation, real/backend verification, `/cold-review`, fix loop, and final verdict | `skills/orchestration/ship-guard/` | `evaluations/test-cases/orchestration-ship-guard-suite.md` |
| `dictation-intent` | `core` | active | `1.0.0` | Ultra-lightweight skill resolving likely Wispr Flow / voice-dictation errors from context; activates only when probable transcription errors appear | `skills/core/dictation-intent/` | `evaluations/test-cases/core-dictation-intent-suite.md` |
| `bstack-mode` | `core` | active | `1.0.0` | Single lightweight lazy-loading hub (`/bstack-mode`) routing each task to 0, 1, or the minimal subset of Bstack skills to save tokens | `skills/core/bstack-mode/` | `evaluations/test-cases/core-bstack-mode-suite.md` |

## How to Register a New Skill

1. Validate the skill with `node scripts/validate/validate.mjs`.
2. Add one row above with its exact `name` and owning category.
3. Add a brief link on the matching page under `brain/04 - Categories/`.

Related: [[Categories Index]] · [[Skill Authoring Guide]] · [[External Integrations]]

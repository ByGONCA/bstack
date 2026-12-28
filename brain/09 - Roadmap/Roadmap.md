---
title: Roadmap
type: roadmap
status: active
---

# Bstack Roadmap

Bstack is currently in **`0.4.0` (`active-skills`)** with **40 native skills** across all 6 categories. Phases 1–2 are complete, Phases 3–6 are in progress, and Phase 7 remains planned.

| Phase | Name | Status | Summary |
|---|---|---|---|
| 1 | **Foundation** | Complete (`0.1.0`) | Repository structure, core docs, templates, config, adapters, install/sync/validate scripts, tests, external registry, Obsidian Brain |
| 2 | **First native skills** | Complete (`0.2.0`) | First native skill (`obsidian-vault-architect`) authored, validated, and registered in [[Skill Registry]] |
| 3 | **Multi-platform installation** | In Progress (`0.4.0`) | Copy/symlink installer, `--explicit-only` adapter injection, `npx skills` compatibility, and live Antigravity verification (Cursor/Claude Code/Codex in-app verification pending) |
| 4 | **Skill orchestration** | In Progress (`0.4.0`) | Lazy-loading `/bstack-mode` hub plus 10 orchestration skills (`obsidian-setup`, `obsidian-orchestrator`, `ui-design-orchestrator`, `ship-guard`, `cold-review`, `workflow-architect`, `model-routing`, `subagent-designer`, `context-handoff`, `worktree-merge-curator`) |
| 5 | **Domain expansion** | In Progress (`0.4.0`) | 40 native skills covering all 6 categories: `core` (4), `engineering` (16), `design` (5), `orchestration` (10), `security` (2), `product` (3) |
| 6 | **Evaluation engine** | In Progress (`0.4.0`) | Deterministic routing & governance runner (`scripts/evaluate/evaluate.mjs`) with `evaluations/datasets/routing-eval-v1.json`, `evaluations/baselines/v0.4.0-baseline.json`, overlap/dependency checks, and opt-in local telemetry (`scripts/telemetry/telemetry.mjs`) |
| 7 | **Release 1.0** | Planned | Stabilized canonical schema, adapters, eval baselines, and versioned `1.0.0` release |

```mermaid
flowchart LR
    P1["1. Foundation (Complete)"] --> P2["2. First Skills (Complete)"]
    P2 --> P3["3. Multi-Platform Install (In Progress)"]
    P3 --> P4["4. Orchestration (In Progress)"]
    P4 --> P5["5. Domain Expansion (In Progress)"]
    P5 --> P6["6. Eval Engine (Planned)"]
    P6 --> P7["7. Release 1.0 (Planned)"]
```

Related: [[Home]] · [[Versioning and Releases]] · [[Evaluation Architecture]]

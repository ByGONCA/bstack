---
title: Roadmap
type: roadmap
status: active
---

# Bstack Roadmap

Only Phase 1 is complete in `0.1.0`. All later phases are **planned** and not yet implemented.

| Phase | Name | Status | Summary |
|---|---|---|---|
| 1 | **Foundation** | Complete (`0.1.0`) | Repository structure, core docs, templates, config, adapters, install/sync/validate scripts, tests, external registry, Obsidian Brain |
| 2 | **First user-authored skill** | Planned | Owner authors the first native skill from `templates/SKILL-TEMPLATE.md`, validates it, and registers it in [[Skill Registry]] |
| 3 | **Multi-platform installation** | Planned | Real installation and live verification of native skills across Cursor, Claude Code, Codex, and Antigravity |
| 4 | **Skill orchestration** | Planned | Define concrete multi-skill routing patterns and orchestration workflows based on real usage |
| 5 | **Domain expansion** | Planned | Expand native skills across `engineering`, `orchestration`, `design`, `security`, and `product` |
| 6 | **Evaluation engine** | Planned | Build automated execution against `evaluations/test-cases/`, `datasets/`, and `baselines/` |
| 7 | **Release 1.0** | Planned | Stabilized canonical schema, adapters, eval baselines, and versioned `1.0.0` release |

```mermaid
flowchart LR
    P1["1. Foundation (Complete)"] --> P2["2. First Skill (Planned)"]
    P2 --> P3["3. Multi-Platform Install (Planned)"]
    P3 --> P4["4. Orchestration (Planned)"]
    P4 --> P5["5. Domain Expansion (Planned)"]
    P5 --> P6["6. Eval Engine (Planned)"]
    P6 --> P7["7. Release 1.0 (Planned)"]
```

Related: [[Home]] · [[Versioning and Releases]] · [[Evaluation Architecture]]

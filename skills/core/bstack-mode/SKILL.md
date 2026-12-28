---
name: bstack-mode
description: Thin lazy-loading router (/bstack-mode) for all 40 Bstack skills and slash commands. Opens 0, 1, or the minimal subset on demand to keep context tiny. Use on /bstack-mode.
license: MIT
metadata:
  author: Bstack
  version: "2.2.1"
---

# Bstack Mode (`/bstack-mode`)

Hub for Bstack's 40 skills. Open **0, 1, or the smallest ordered subset** of `SKILL.md` files on demand—never pre-load unrelated skills.

## Rules

1. **Zero-skill default**: Trivial edits/questions load **no** extra `SKILL.md`.
2. **Lazy stage-by-stage (`<=2` extra skills/turn)**: Read only the active `SKILL.md` (+ matching `references/*.md`), capped at **2 extra skills per turn** unless running `/ship-guard full` or explicitly named. In `--explicit-only` installs, read the matched installed `SKILL.md` directly on demand.
3. **Lean context**: Use `file:line` pointers, run scripts before LLMs, filter output to failures + summary.
4. **Dictation**: Invoke `core/dictation-intent` only on garbled voice dictation.
5. **Subagent ROI (context offload + surgical packets)**:
   - **Context/research offload**: For broad context lookup, docs/codebase research, or multi-area audits (`>=4` files), **proactively spawn** 1–3 **`standard`**-tier `research` subagents (not `light`; reserve `light` strictly for narrow mechanical inventory) to return a compact `<=25`-line Context Packet (`file:line`, facts, constraints) so the strong parent stays clean and saves quota.
   - **Surgical direct context vs. blind review**: Pass a **direct surgical Context Packet** (goal + exact `file:line` pointers + 2–3 constraints; never full chat/files) to focused research or bounded execution workers to skip discovery waste. Pass **zero chat history** (diff + acceptance criteria only) to `/cold-review`.
   - **Action & review**: Keep `<=3` files or tightly coupled edits direct on parent; spawn **1 zero-context `/cold-review`** worker (minimum `standard` tier, never `light`; `heavy`/`diverse-panel` for security/DB/concurrency) before closing multi-phase or `>=4`-file changes; emit `Subagent: ...` micro-trace.
6. **Obsidian loop**: If the repo has a vault (e.g. `brain/`), run L0–L1 recall (`obsidian-context-engineering`, `<=3` reads incl. `Mistakes & Anti-Patterns.md`) before non-trivial work, and capture standing rules/mistakes (`obsidian-knowledge-extractor`).
7. **Micro-trace**: Emit 1 short status line when a skill acts (`Obsidian:`, `Subagent:`, `Security:`, `Ship guard:`); skip on trivial turns.
8. **`poteto-mode`**: When active, it owns style/principles/kickoff; `bstack-mode` only routes to Bstack skills.
9. **Clarify before spawning/guessing**: If the goal, scope, or what to extract/evaluate (e.g., from a site, repo, or clip) is ambiguous, ask **1–3 objective, easy-to-answer questions first** (plain language, concrete options + default when helpful)—never launch speculative subagents or hallucinate intent.
10. **Safety**: Never claim unexecuted checks passed; pause before irreversible actions (deploy, force-push, deletes, external sends).

## Routing Map (40 Skills)

- **Core/Research**: dictation → `core/dictation-intent` · `/skill-eval` → `core/skill-doctor` · `/research` → `core/deep-research` · `/repo-audit` → `engineering/codebase-research`
- **Product**: `/ideas` → `product/idea-forge` · `/spec` → `product/spec-architect` · feedback triage → `product/feedback-to-roadmap`
- **Orchestration**: `/parallel` → `orchestration/workflow-architect` · model tier → `orchestration/model-routing` · worker briefs → `orchestration/subagent-designer` · `/handoff` → `orchestration/context-handoff` · `/cold-review` → `orchestration/cold-review` · `/merge-worktrees` → `orchestration/worktree-merge-curator` · `/ship-guard` → `orchestration/ship-guard`
- **Engineering**: contracts → `engineering/api-contract-architect` · `/migrate` → `engineering/db-migration-guard` · `/backend-verify` → `engineering/backend-verify` · `/cli-harness` → `engineering/agent-cli-harness` · `/lint-gates` → `engineering/lint-quality-gates` · `/test-guard` → `engineering/test-guard` · `/debug` → `engineering/debug-root-cause` · `/perf` → `engineering/perf-budget-auditor` · `/release` → `engineering/release-and-ci-guard`
- **Security**: `/security-audit` → `security/security-audit` · `/deps-guard` → `security/deps-and-permissions-guard`
- **UI/A11y**: `/ui` → `orchestration/ui-design-orchestrator` · single UI fix → `engineering/responsive-layout-architect` | `design/ui-anti-slop` | `design/ui-alignment-ruler` | `design/ui-motion-craft` · `/a11y` → `design/a11y-audit`
- **Obsidian**: `/obsidian-setup` → `orchestration/obsidian-setup` · multi-step vault → `orchestration/obsidian-orchestrator` · `/mistakes`/rules → `engineering/obsidian-knowledge-extractor` · recall → `engineering/obsidian-context-engineering` · single vault task → `engineering/obsidian-vault-architect` | `engineering/obsidian-graph-engine` | `design/obsidian-design-system` | `engineering/obsidian-vault-auditor`

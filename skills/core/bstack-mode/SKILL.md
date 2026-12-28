---
name: bstack-mode
description: Thin lazy-loading router (/bstack-mode) for all 39 Bstack skills and slash commands. Opens 0, 1, or the minimal subset on demand to keep context tiny. Use on /bstack-mode.
license: MIT
metadata:
  author: Bstack
  version: "2.0.0"
---

# Bstack Mode (`/bstack-mode`)

## Mission

Keep **only** this compact router in mind, then open **0, 1, or the smallest ordered subset** of Bstack's 39 skills on demand. In `--explicit-only` installs (`~241 tok` startup), `/bstack-mode` acts as the single hub that lazily reads any skill's `SKILL.md` whenever it helps the task—never pre-load unrelated skills.

## Token & Context Budget Rules

1. **Default to zero extra skills**: Trivial 1–2 line edits, simple questions, or deterministic shell commands load **no** additional `SKILL.md`.
2. **Load lazily, one stage at a time**: Read only the `SKILL.md` for the active step—and only the `references/*.md` file for the active mode inside it.
3. **Never dump full artifacts**: Pass pointers (`file:line`, SHAs, compact packets) instead of pasting large files or raw logs.
4. **Script before LLM & filter outputs**: Run deterministic checks as scripts, filter output to failures + summary, keep bulky data on disk.
5. **Respect `dictation-intent` silently**: Only invoke on probable voice-dictation/Wispr Flow errors; skip clean prompts.
6. **Subagents buy clean context, quota & speed—not fewer total tokens**: Apply the ROI gate (`<=3` files → direct; `>=4` files / parallel research / blind review → spawn `standard`/`light` workers, keeping judgment & review on the strong parent).
7. **Non-blocking update hint**: When `/bstack-mode` is invoked directly (at most once per session, if CLI/network are available), run `npx skills check` briefly; if an update exists, append 1 line (`Update available — run npx skills update -g`). Skip silently when offline.
8. **Active Obsidian memory loop**: When a workspace has an Obsidian vault (e.g. `brain/`), run fast L0–L1 recall (`engineering/obsidian-context-engineering`, `<=3` reads including active `Mistakes & Anti-Patterns.md` entries) before non-trivial changes, and proactively capture standing rules, decisions, or reusable corrected mistakes (`engineering/obsidian-knowledge-extractor`).
9. **Compact 1-line micro-traces (~10 tokens)**: Whenever a skill performs a real action, emit 1 short status line (`Obsidian: ...`, `Subagent: ...`, `UI pipeline: ...`, `Research: ...`, `Security: ...`, `Perf: ...`, etc.). Skip on trivial turns.

## Lazy Routing Table (All 39 Skills & Slash Commands)

| User Intent / Slash Command | Open Only | Do NOT Open |
|---|---|---|
| Trivial edit / quick question | *(none — execute directly)* | All skills |
| Garbled voice dictation (Wispr Flow) | `core/dictation-intent` | Everything else unless needed |
| Check Bstack health, drift, tokens (`/skill-eval`) | `core/skill-doctor` | App security/code reviews |
| External web/docs/API/lib research (`/research`) | `core/deep-research` | Local repo audit |
| Full repo audit, bug hunt, drift, ideas (`/repo-audit`) | `engineering/codebase-research` | Single PR diff (`cold-review`) |
| Open-ended ideas, strategy, reframing (`/ideas`) | `product/idea-forge` | Locking v1 specs |
| Triage feedback / bug logs / Mistakes into Now-Next-Later | `product/feedback-to-roadmap` | Writing v1 specs |
| Scope a new feature / write a lean spec (`/spec`) | `product/spec-architect` | Coding or UI polish |
| Design a workflow / fan-out DAG (`/parallel`) | `orchestration/workflow-architect` | `subagent-designer` unless drafting briefs |
| Pick cheap vs. strong model per subagent | `orchestration/model-routing` | Full pipeline |
| Create/brief/audit a subagent prompt | `orchestration/subagent-designer` | `cold-review` (code, not specs) |
| Pause, resume, or compress state (`/handoff`) | `orchestration/context-handoff` | `obsidian-knowledge-extractor` |
| Unbiased zero-context code/diff review (`/cold-review`) | `orchestration/cold-review` | Builder chat history |
| Merge/curate parallel Git worktrees (`/merge-worktrees`) | `orchestration/worktree-merge-curator` | Unrelated skills |
| Typed API/IPC/event contracts | `engineering/api-contract-architect` | Live API checks |
| Zero-downtime DB migration review (`/migrate`) | `engineering/db-migration-guard` | Live API tests |
| Prove backend/API/DB works for real (`/backend-verify`) | `engineering/backend-verify` | UI pipeline |
| Agent-operable CLI & output invariant loop (`/cli-harness`) | `engineering/agent-cli-harness` | HTTP/DB API checks (`backend-verify`) |
| Audit/write behavioral tests (`/test-guard`) | `engineering/test-guard` | Live API tests |
| Tricky bug, flake, or slow path (`/debug`) | `engineering/debug-root-cause` | Speculative refactors |
| Measure bundle, startup, RAM, FPS, queries (`/perf`) | `engineering/perf-budget-auditor` | Static CSS polish |
| OWASP/auth/RLS/injection/secrets audit (`/security-audit`) | `security/security-audit` | General code review |
| Deps, lockfiles, install scripts, scopes (`/deps-guard`) | `security/deps-and-permissions-guard` | Source injection audits |
| Release, CI matrix, packaging, rollback (`/release`) | `engineering/release-and-ci-guard` | Routine internal diffs |
| Full end-to-end quality gate (`/ship-guard`) | `orchestration/ship-guard` | Re-opening child docs manually |
| Full UI build / redesign / reference (`/ui`) | `orchestration/ui-design-orchestrator` | Individual UI skills until stage starts |
| Single UI issue (layout / slop / align / motion) | *Only* `engineering/responsive-layout-architect`, `design/ui-anti-slop`, `design/ui-alignment-ruler`, or `design/ui-motion-craft` | `ui-design-orchestrator` |
| WCAG AA / keyboard / focus / contrast (`/a11y`) | `design/a11y-audit` | Aesthetic token redesign |
| Standing rule / mistake ledger (`/mistakes`) | `engineering/obsidian-knowledge-extractor` | `obsidian-orchestrator` |
| Pre-action Obsidian recall | `engineering/obsidian-context-engineering` | Full vault scans |
| Create/safely upgrade AI Obsidian vault (`/obsidian-setup`) | `orchestration/obsidian-setup` | Editing without dry-run approval |
| Multi-step Obsidian vault task | `orchestration/obsidian-orchestrator` | All 6 Obsidian skills at once |
| Single Obsidian task | *Only* `engineering/obsidian-vault-architect`, `engineering/obsidian-knowledge-extractor`, `engineering/obsidian-context-engineering`, `engineering/obsidian-graph-engine`, `design/obsidian-design-system`, or `engineering/obsidian-vault-auditor` | `obsidian-orchestrator` |

**Routing rules:** If 2 rows match (e.g., UI + backend), open one stage at a time in dependency order; in `--explicit-only` installs (where non-allowlisted skills have `disable-model-invocation: true`), read the matched skill's installed `SKILL.md` directly on demand rather than waiting for auto-invocation. If a target skill is missing locally, offer `npx skills add ByGONCA/bstack -g`.

## Optional `poteto-mode` Pairing

Works standalone on every provider. When `/poteto-mode` is also active:
- Let `poteto-mode` own style, principles, playbooks, and `worker.md` kickoff rules.
- Let `bstack-mode` route **only** to Bstack's specialized skills when a task matches the table above (zero duplication).

## Constraints

- Never load all Bstack skills into context.
- Never load a parent orchestrator for a single trivial concern.
- Never claim checks, reviews, or backend paths passed unless actually executed.
- Pause before irreversible actions (deploy, force-push, deleting worktrees/data, external sends).

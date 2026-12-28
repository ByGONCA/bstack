---
name: bstack-mode
description: Thin lazy-loading router (/bstack-mode) for Bstack. Opens 0, 1, or the minimal subset of skills on demand to save context and complement poteto-mode across Cursor, Claude Code, Codex, and Antigravity. Use on /bstack-mode.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Bstack Mode (`/bstack-mode`)

## Mission

Act like `/poteto-mode`'s thin hub, tailored to Bstack: keep **only** this compact router in mind, then open **0, 1, or the smallest ordered subset** of Bstack skills on demand. Never pre-load unrelated skills.

## Token & Context Budget Rules

1. **Default to zero extra skills**: Trivial 1–2 line edits, simple questions, or deterministic shell commands load **no** additional `SKILL.md`.
2. **Load lazily, one stage at a time**: Read only the `SKILL.md` for the active step—and only the `references/*.md` file for the active mode inside it.
3. **Never dump full artifacts**: Pass pointers (`file:line`, SHAs, compact packets) instead of pasting large files or raw logs.
4. **Script before LLM & filter outputs**: Run deterministic checks as scripts, filter command/test output to failures + summary by default (keep raw only when debugging), and keep bulky data on disk instead of pasting it into context.
5. **Respect `dictation-intent` silently**: Only invoke it when a prompt contains probable voice-dictation/Wispr Flow errors; ignore on clean prompts.
6. **Subagents buy context & quality, not fewer total tokens**: Spawn smaller/cheaper workers (`light`) only for bounded, verifiable work to keep the main thread clean; keep judgment, architecture, and final review on the main/strong model.
7. **Non-blocking update hint (0 always-loaded tokens)**: When `/bstack-mode` is invoked directly (at most once per session, if CLI/network are available), run `npx skills check` briefly; if an update exists, append 1 line (`Update available — run npx skills update -g`). Never auto-update, never stall, and skip silently when offline or unavailable.

## Lazy Routing Table (Open Only What Matches)

| User Intent | Open Only | Do NOT Open |
|---|---|---|
| Trivial edit / quick question | *(none — execute directly)* | All skills |
| Garbled voice dictation (Wispr Flow) | `core/dictation-intent` | Everything else unless task needs it |
| Design a workflow / optimize bloated flow | `orchestration/workflow-architect` | `subagent-designer` unless drafting briefs |
| Pick cheap vs. strong model per subagent | `orchestration/model-routing` | Full pipeline |
| Create/brief/audit a subagent prompt | `orchestration/subagent-designer` | `cold-review` (that's for code, not specs) |
| Pause, resume, or compress stage state | `orchestration/context-handoff` | `obsidian-knowledge-extractor` |
| Unbiased zero-context code/bug review | `orchestration/cold-review` | Builder chat history |
| Merge/curate parallel Git worktrees | `orchestration/worktree-merge-curator` | Unrelated design/Obsidian skills |
| Prove backend/API/DB works for real | `engineering/backend-verify` | UI pipeline |
| Full end-to-end release/task gate | `orchestration/ship-guard` | Re-opening child docs manually before routing |
| Full UI build / redesign / screenshot | `orchestration/ui-design-orchestrator` | Individual UI skills until stage starts |
| Single UI issue (layout / slop / align / motion) | *Only* the owning skill (`responsive-layout-architect`, `ui-anti-slop`, `ui-alignment-ruler`, or `ui-motion-craft`) | `ui-design-orchestrator` |
| Multi-step Obsidian vault task | `orchestration/obsidian-orchestrator` | All 6 Obsidian skills at once |
| Single Obsidian task | *Only* the owning skill (`obsidian-vault-architect`, `obsidian-knowledge-extractor`, `obsidian-context-engineering`, `obsidian-graph-engine`, `obsidian-design-system`, or `obsidian-vault-auditor`) | `obsidian-orchestrator` |

**Routing rules:** If 2 rows match (e.g., UI + backend), open one stage at a time in dependency order; if a target skill is not installed locally, say so and offer `npx skills add ByGONCA/bstack -g`.

## Optional `poteto-mode` Pairing

`bstack-mode` works standalone on every provider. When `/poteto-mode` is also active:
- Let `poteto-mode` own style, principles, playbooks, and `worker.md` kickoff rules.
- Let `bstack-mode` route **only** to Bstack's specialized skills when a task matches the table above (zero duplication).
- Defer concrete model slugs to `pstack-models.mdc` when present (`model-routing`).

## Constraints

- Never load all Bstack skills into context.
- Never load a parent orchestrator (`ui-design-orchestrator`, `obsidian-orchestrator`, `ship-guard`) for a single trivial concern.
- Never claim checks, reviews, or backend paths passed unless actually executed and inspected.
- Pause before irreversible actions (deploy, force-push, deleting worktrees/data, external sends).

# Provider-Agnostic Tier Mapping Guide

Keep Bstack blueprints and briefs neutral using these 4 tiers. Map them to the active host's available models at dispatch time — never assume a hardcoded vendor slug works everywhere.

## Neutral Tiers

| Tier | Intent | Cost Profile |
|---|---|---|
| `light` | Fast, low-cost execution for narrow, verifiable work | Lowest |
| `standard` | Default balanced model for multi-file coding and synthesis | Medium |
| `heavy` | Highest-reasoning model for deep debugging, design, and ambiguity | High |
| `diverse-panel` | 2–3 distinct model families reviewing the same brief independently | High (targeted use) |

## Host Translation Examples (Verify Available Models at Runtime)

- **Antigravity (`invoke_subagent`)**: Map `light` → lightest fast option (`flash_lite` / `flash`), `standard` → `inherit` (or balanced tier), `heavy` → `pro` (only when justified), checking the live tool enum.
- **Cursor + `poteto-mode` (`pstack-models.mdc`)**: Honor the user's configured role lines in `~/.cursor/rules/pstack-models.mdc` (`swarm workers` for `light`/verification/mechanical roles; `feature, refactoring`, `bug-fix`, `judgment and prose` for `standard`/`heavy`). If a slug is rejected, fall back to the host's closest valid slug and report it.
- **Claude Code / Codex / Orca workers**: Select the host's smallest available model for `light`, default coding model for `standard`, and strongest reasoning model for `heavy`.

## Rule of Drift
Model names change frequently. Record the **capability tier** in reusable skills and briefs; record concrete slugs only in local host config or session logs.

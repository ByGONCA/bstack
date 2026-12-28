# Codebase Research Lenses & Subagent Contract

Use 2–4 orthogonal read-only lenses depending on repo size. Assign each lens to an isolated worker (or sequential pass when subagents are unavailable) so findings stay thorough without bloating the parent context window.

## 1. The Four Lenses

| Lens | Focus | Suggested Tier (`model-routing`) | Primary Evidence |
|---|---|---|---|
| **A. Logic, Runtime & Edge Cases** | Real bugs, unhandled errors, boundary inputs, symlink/path issues, concurrency/races, silent failures | `standard` | `file:line` + concrete failing input/scenario |
| **B. Config, Contracts & Drift** | Mismatches between code, configs, schemas, manifests, docs, CI, and CLI flags | `light` / `standard` | Two disagreeing `file:line` citations |
| **C. Tests & Verification Gaps** | Critical paths lacking tests, brittle/mock-heavy tests, untested scripts, missing CI platforms | `light` | Missing coverage + exact untested branch/file |
| **D. Leverage & Opportunities** | Repeated manual work worth scripting, missing high-value capabilities, architectural simplification, catalog/feature gaps | `standard` | Observed friction + minimal concrete proposal |

## 2. Subagent Brief Template (Pairs with `subagent-designer`)

Include only what the worker needs (never dump full chat history):

```text
Role: <Lens Name> (read-only)
Goal: Audit <target path/scope> strictly through <Lens Name>.
Rules:
- Read-only. Do not edit files.
- Cite exact file:line (and command output if run) for every finding.
- Discard speculation and cosmetic nitpicks.
- Return <=25 lines using the required schema below.
```

## 3. Compact Return Schema (Pairs with `context-handoff`)

```markdown
## Lens: <Name>
- Scope inspected: <dirs/files/commands>
- P0 (Critical): <file:line — concrete failure mode — 1-line fix direction> (or "none")
- P1 (Important): <...>
- P2 (Minor/Drift): <...>
- Opportunities (max 3): <anchor file — proposal — expected payoff>
- Unchecked / blind spots: <what could not be verified>
```

## 4. Anti-Noise Filter (Parent Synthesis)

Before putting any finding into the final report:
1. Verify high-severity (`P0`/`P1`) claims directly at `file:line` on the parent model—never parrot a subagent blindly.
2. Deduplicate overlapping items reported by two lenses.
3. Group fixes vs. opportunities into 2–3 bounded packages the user can approve in one reply.

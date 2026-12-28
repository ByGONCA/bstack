---
name: codebase-research
description: Deep repo audit, hidden bug-hunting, drift detection, and improvement mapping via parallel read-only lenses. Use for repo audits/exploration; not PR diffs (cold-review) or 1 known bug.
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Codebase Research (`/repo-audit`)

## Mission

Map an unfamiliar repository or audit a codebase with zero guesswork—uncovering **hidden bugs, contract drift, test gaps, and high-leverage improvements** grounded in `file:line` evidence and real tool output.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Whole-repo or subsystem discovery, architecture mapping, hidden bug/edge-case hunts, doc/config/code drift audits, and opportunity spotting anchored in actual files.
  - Coordinating read-only specialist lenses (parallel subagents when available) to keep the main context window clean.
- **Out of scope**:
  - Reviewing a single pending PR or small diff (use `cold-review`).
  - Reproducing and fixing one already-reported bug (use `debug-root-cause`).
  - Editing code automatically during a research pass unless the user asks to act on findings.
  - External web/ecosystem research (use `deep-research`) or pure strategy brainstorming (use `idea-forge`).

## When to Apply Implicitly

Apply a lightweight version of this discipline even without being explicitly asked whenever you:
- Enter an unfamiliar module before a non-trivial refactor or multi-file feature.
- Notice contradictions between config, docs, tests, and implementation.
- Need to verify whether a helper, convention, or check already exists before building something new.

## Workflow

1. **Ground with deterministic checks first**: Run existing fast repo checks (status, git log, validator, tests, build, or bundled audit scripts) before reading files manually. Filter output to summary + failures.
2. **Map topology**: List directory structure, entry points, configs, and recent commits so you know where truth lives and where churn happens.
3. **Choose execution shape** (with `workflow-architect` / `model-routing`):
   - **Small scope (<=10 files)**: inspect directly in the main thread.
   - **Medium/large repo**: fan out **read-only parallel subagents** (one lens per worker; see `references/research-lenses.md`) briefed via `subagent-designer` rules. Use deterministic scripts for mechanical inventory/drift sweeps, **`standard` (never `light`)** for research/audit lenses, and keep framing + synthesis on the strong parent model.
   - If the host does not support subagents, run the same lenses sequentially and record compact bullets to avoid context drift.
4. **Enforce evidence & anti-noise rules**:
   - Every bug, drift item, or claim requires exact `file:line` evidence or command output.
   - Do **not** dump raw file contents between agents—return compact `context-handoff`-style summaries (`<=25` lines per lens).
   - Discard vague style opinions that cannot break behavior, mislead users, or waste meaningful effort.
5. **Cross-link findings to action**:
   - Security/secret/auth risk → note for `security-audit`.
   - Known broken invariant / flake / perf hit → hand off to `debug-root-cause`.
   - Unclear product direction or strategy → feed real friction into `idea-forge` or `spec-architect`.
   - External library uncertainty → pair with `deep-research`.
6. **Emit Compact Research Report** (lead with 1 micro-trace line: `Repo research: <N lenses / checks> — <P0/P1 counts & opportunities>`):
   - **Baseline health**: exact checks executed + pass/fail stats.
   - **Bugs & risks (`P0 → P1 → P2`)**: `file:line`, failure mode, minimal fix direction.
   - **Drift & structural debt**: where implementation, config, docs, or tests disagree.
   - **Code-anchored opportunities**: 3–5 concrete ideas tied to actual gaps (label `Quick Win` / `High Leverage`).
   - **Actionable next packages**: 2–3 bounded next steps the user can pick from immediately.
   - **Sanitation split (when auditing cleanup/debt)**: Measure counts with real commands run *now* (never estimates); separate safe mechanical fixes from human-judgment calls (e.g., exports that may be consumed dynamically), defaulting to the conservative option when unconfirmed.

## Constraints

- Stay read-only during research passes—never modify files until the user chooses what to execute.
- Never claim a file, check, or bug was verified without reading the lines or running the command.
- Keep parallel workers bounded and non-overlapping (distinct lenses or directory slices).
- Pause before flagging speculative rewrites as required fixes.

## Completion Criteria

- Baseline deterministic checks ran (or blocker recorded honestly).
- Every reported bug/drift item cites `file:line` or real command output.
- Report separates proven defects from opportunities and ends with clear executable packages.

## References

- `references/research-lenses.md` — 4 read-only research lenses, subagent brief template, return schema, and anti-noise filter.

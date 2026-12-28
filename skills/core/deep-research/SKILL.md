---
name: deep-research
description: Primary-source web/docs/API research with version/date tracking, counter-evidence, and parallel option comparison. Use for libs/APIs/trade-offs; not repo audits or ideation.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Deep Research (`/research`)

## Mission

Produce **accurate, current, unbiased research**—never stale training-data guesses or hype-driven blog summaries—by prioritizing primary sources, checking counter-evidence, and delivering an actionable comparison you can decide on immediately.

## Scope & Boundaries

- **In scope (`core`)**:
  - Technical web/docs research, library/framework/SDK evaluation, version-sensitive API checks, ecosystem comparisons (`A vs B`), best practices, and prior-art discovery.
  - Parallel option-by-option research using read-only subagents when comparing multiple candidates.
- **Out of scope**:
  - Auditing local repo code/bugs (use `codebase-research`).
  - Divergent product/strategy brainstorming without external lookup (use `idea-forge`).
  - Simple 1-line factual lookups or trivial edits that need no research.

## When to Apply Implicitly

Use this discipline even when the user does not explicitly say "research" whenever:
- A task depends on a fast-moving library, SDK, API, CLI flag, or cloud platform feature where outdated syntax causes bugs.
- You face a real architectural choice (`tool/pattern A vs B`) with non-obvious trade-offs.
- A claim could be verified against official docs or upstream source instead of assumed from memory.

## Workflow

1. **Frame the decision**: State the exact question, constraints (stack, scale, budget, OS/runtime), and criteria that actually matter.
2. **Search primary sources first** (see `references/source-and-synthesis-guide.md`):
   - Tier 1: Official docs, versioned API references, upstream source code/changelogs, standards/RFCs.
   - Tier 2: Release notes, peer-reviewed papers, production engineering postmortems.
   - Tier 3: Forums/blogs (use only as clues to verify against Tier 1—never as sole proof).
   - Always capture **version/date** so old APIs are never mixed with current ones.
3. **Parallelize multi-option comparisons** (when subagents are available):
   - When comparing 2–4 distinct candidates, spawn one read-only worker per candidate (`model-routing`: `light` for fact extraction, `standard` for trade-off analysis; briefed via `subagent-designer`).
   - Require each worker to return a fixed compact packet (`<=20` lines, `context-handoff` style) with verified facts, limits, and sources. Keep synthesis and final judgment on the strong parent model.
4. **Seek counter-evidence (mandatory anti-bias step)**:
   - For every leading recommendation, run at least one adversarial query targeting **gotchas, known bugs, limitations, pricing cliffs, migration pain, or when it fails in production**.
5. **Label confidence honestly**:
   - **`Verified`**: directly backed by a primary source/doc/test with date or version.
   - **`Inferred`**: reasonable synthesis from verified facts.
   - **`Uncertain`**: conflicting, outdated, or unverified claim—state what would resolve it.
6. **Emit Compact Research Brief** (lead with 1 micro-trace line: `Research: <N primary sources> (<version/date>) + counter-evidence checked`):
   - **Short answer / recommendation** (lead with the verdict).
   - **Comparison matrix** (real criteria, not marketing slogans).
   - **Gotchas & counter-evidence** ("when NOT to choose this").
   - **Open uncertainties & citations** (exact source links + versions/dates).
   - **Next step**: concrete action, small prototype (`prototype`), or handoff to `spec-architect` / `idea-forge`.

## Constraints

- Never cite a URL, benchmark, version, or API method you did not actually inspect in this session.
- Never silently blend docs from two different major versions.
- Never omit counter-evidence when recommending a tool, architecture, or pattern.
- Avoid dumping raw search results or entire web pages into the main thread—synthesize into concise, cited facts.

## Completion Criteria

- Decision criteria and constraints are explicit.
- Primary sources checked with versions/dates where relevant.
- Counter-evidence / failure modes included for the recommended path.
- Every key claim carries a confidence label (`Verified` / `Inferred` / `Uncertain`) and source link.

## References

- `references/source-and-synthesis-guide.md` — source hierarchy, counter-evidence query templates, comparison matrix, and subagent research brief.

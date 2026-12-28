# Source Hierarchy, Counter-Evidence & Synthesis Guide

## 1. Source Reliability Tiers

| Tier | Sources | How to Use |
|---|---|---|
| **Tier 1 (Primary)** | Official docs, versioned SDK/API docs, upstream repo source, RFCs/specs, official changelogs | Authoritative proof for syntax, behavior, defaults, and deprecations |
| **Tier 2 (High-Signal)** | Engineering postmortems, benchmarks with reproducible methodology, GitHub issues/PRs from maintainers | Strong evidence for real-world trade-offs, bugs, and operational cost |
| **Tier 3 (Clue Only)** | Blog posts, tutorials, Q&A threads, social posts | Use only to discover keywords or hypotheses; verify against Tier 1 before relying on them |

## 2. Mandatory Counter-Evidence Queries

Before recommending an option, run at least one targeted adversarial query:
- `"<tool/lib>" limitations OR gotchas OR "why we moved away" OR postmortem`
- `"<tool/lib>" "<version>" breaking changes OR deprecated`
- `"<tool/lib>" vs "<alternative>" production issues OR performance`

## 3. Parallel Subagent Brief (For 2–4 Candidate Comparisons)

```text
Role: Ecosystem Researcher — <Candidate X> (read-only)
Goal: Evaluate <Candidate X> against criteria: <list>.
Requirements:
- Prioritize Tier 1 official docs and record exact version/date.
- Run >=1 adversarial query for limitations/gotchas/failure modes.
- Label claims: Verified | Inferred | Uncertain.
- Return <=20 lines with citations; do not dump raw web pages.
```

## 4. Comparison Matrix Template

| Criterion | Option A | Option B | Notes / Confidence |
|---|---|---|---|
| Solves core constraint | ... | ... | `Verified (source, version)` |
| Operational / maintenance cost | ... | ... | `Verified` / `Inferred` |
| Known failure modes / lock-in | ... | ... | From counter-evidence |
| Fit with current stack | ... | ... | Anchored in repo facts |

**Recommendation:** `<Option>` — because `<1-2 decisive criteria>`.
**When NOT to pick it:** `<exact condition where the runner-up wins>`.

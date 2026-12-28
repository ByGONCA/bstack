# Subagent & Brief Audit Checklist

Use this rubric for **Mode 3 (Audit)**. Ground every finding in an exact line or omitted section of the target spec/brief. Do not invent hypothetical problems.

## Severity Levels
- **P0 — Critical / Unsafe**: Over-privileged destructive actions without approval gate; overlapping write scopes across concurrent workers; secrets or credentials inlined in prompt.
- **P1 — High / Likely Failure**: Missing done predicate or verification command; multi-goal "do everything" agent; implicit dependency on parent chat history; no escalation trigger (`BLOCKED` path); no structured output contract (risks raw log dumps flooding parent context).
- **P2 — Medium / Friction or Waste**: Large code blocks pasted instead of file pointers; redundant copying of repository/global rules; vague anti-patterns ("write clean code"); hardcoded vendor-specific model slugs or frontmatter in a reusable spec.

## Audit Rubric

| Dimension | Pass Condition | Common Failure |
|---|---|---|
| **Single responsibility** | One clear outcome and owner role | Combines research, coding, deploy, and review in one prompt |
| **Least privilege** | Read-only by default; minimal write/exec scope | Gives full shell/write access to a reviewer or researcher |
| **Write isolation** | Disjoint paths/branch/dir per concurrent worker | Multiple workers told to "update docs and tests" in the same files |
| **Context discipline** | Uses file paths, symbols, SHAs, and short summaries | Pastes hundreds of lines of code or full conversation transcripts |
| **Verification gate** | Names an executable check or observable proof artifact | Ends with "make sure everything works" |
| **Escalation & honesty** | Defines when to return `BLOCKED` and requires listing *all* proven issues | Encourages guessing or stops after the first bug found |
| **Portability** | Provider-agnostic canonical definition | Couples core instructions to one vendor's proprietary schema |
| **`poteto-mode` harmony** | Optional kickoff hook (`worker.md`), fresh-by-default note, capability tier | Hardcodes `worker.md` unconditionally (breaks when absent) or copies `poteto-mode` verbatim |

## Audit Output Format

1. **Summary verdict**: `READY` | `NEEDS FIXES` | `UNSAFE`
2. **Findings** (sorted `P0 → P1 → P2`): each entry cites the exact section/line, impact, and smallest fix.
3. **Minimal patched snippet** (only the changed sections—do not rewrite untouched lines).
4. **Verification note**: state clearly whether the audited spec was exercised live or reviewed statically only.

---
name: lint-quality-gates
description: Configure lint quality gates (ESLint/Biome), agent-readable custom rules (max-lines, console/import guards), warning burndown, and safe file-size refactoring for TypeScript, Next.js, TSX, and Expo apps. Use on lint setup, warning cleanup, or splitting oversized files; not for visual styling or full perf audits.
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Lint Quality Gates (`/lint-gates`)

## Mission

Turn linters from noisy warning walls into **fast, agent-readable quality gates**—measuring real counts first, enforcing clean architectural seams on TypeScript/Next.js/TSX/Expo codebases, and splitting oversized files safely (`1 file = 1 commit`) without hiding behavior changes.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Splitting formatter/fast lint (e.g., Biome) from type-aware/framework rules (e.g., ESLint + `typescript-eslint`, React/Next/Expo plugins).
  - Adding small, high-signal custom rules whose error messages guide fixes by responsibility seam (`max-lines`, `no-direct-console`, server/client import boundaries).
  - Adopting gates incrementally on legacy repos using a documented baseline ignore list and rule-by-rule warning burndown.
  - Refactoring oversized files cleanly by responsibility seam while preserving public exports.
- **Out of scope**:
  - Pure visual styling/aesthetics (`ui-anti-slop`).
  - Performance profiling or bundle budgets (`perf-budget-auditor`).
  - Full repo architecture/bug hunts unrelated to lint or module size (`codebase-research`).

## Workflow

1. **Measure baseline first**: Detect the package manager, existing config (`eslint.config.*`, `biome.json`, `tsconfig.json`), and framework (Next.js, React/TSX, Expo/React Native). Run existing lint, typecheck, and test commands *now* and record exact error/warning counts.
2. **Choose the minimal gate split**: Load `references/rules-and-stacks.md` for the detected stack. Keep formatting and syntax checks in one fast tool; keep type-aware and framework-specific rules in ESLint without overlapping rules.
3. **Adopt incrementally (legacy repos)**: Put new strict rules on `error` for new/touched code and add existing offenders to an explicit, temporary baseline ignore list—never disable a rule silently or bulk-fix unrelated modules in one diff.
4. **Burn down warnings rule-by-rule**: Work one rule (or small related batch) at a time. Run lint + typecheck + relevant tests after each batch. Fix root causes; avoid broad `eslint-disable` comments without a concrete reason.
5. **Split oversized files by seam (`1 file = 1 commit`)**:
   - Cut by **responsibility**, never by line number:
     - Business logic → domain service / use-case module
     - Repeated UI blocks → reusable subcomponent (`.tsx`)
     - Data access / API calls → repository or adapter module
     - Helper clusters → domain-specific utility module
   - If a file has no real seam, **stop and report it** rather than inventing a hollow `utils.ts`.
   - Preserve the original module's public exports and signatures so callers stay untouched.
   - Verify with lint + typecheck + tests after every single file split before starting the next.
6. **Verify and report**: Emit a 1-line micro-trace (`Lint gates: <errors>/<warnings> before -> <after> (<stack>, mode=<setup|burndown|split>)`) plus exact commands executed and any remaining baseline entries.

## Constraints

- Never claim warning counts or passing checks without running the commands in the current session.
- Never split multiple oversized files inside a single commit or batch when tests are scarce—isolate failures one file at a time.
- Never change runtime behavior, public export names, or formatting of unrelated files during a gate setup or file-size refactor.
- Pause before upgrading major ESLint/Biome/TypeScript versions or removing existing CI checks.

## Completion Criteria

- Baseline and final lint/typecheck/test commands executed with exact counts reported.
- Rules remain non-overlapping and agent-readable (messages name the seam/action, not just a violation).
- Any refactored file preserves public exports and passes checks independently.

## References

- `references/rules-and-stacks.md` — Stack profiles (TypeScript, Next.js, TSX, Expo/React Native), ESLint/Biome split, and agent-readable custom rule patterns.

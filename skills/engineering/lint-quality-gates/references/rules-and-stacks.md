# Lint Rules & Stack Profiles

Use only the section matching the target repository. Avoid adding overlapping rules between Biome/Prettier and ESLint.

## 1. Two-Role Split (ESLint + Biome / Prettier)

| Tool | Best Responsibility | Avoid Duplicating |
|---|---|---|
| **Biome** (or Prettier) | Formatting, import sorting, ultra-fast syntax/suspicious rules | Framework rules or type-aware async checks |
| **ESLint** | Type-aware rules (`typescript-eslint`), framework rules (Next.js, React Hooks, Expo), and small custom project rules | Pure formatting/indentation rules |

## 2. Agent-Readable Custom Rules

Write error messages that explain *where to move code*, not just that a limit failed:

- **`max-lines` (default ceiling: 300–400 lines for source files)**:
  - Skip type-only / barrel re-export files by AST syntax (not filename).
  - Run test files in a separate `warn` block or opt-in so production code stays strict.
  - Message lists the 4 seams: domain service, reusable subcomponent, repository/adapter, domain utility module.
- **`no-direct-console`**:
  - Allow `console` only inside the project's logger adapter, CLI scripts, or tests; direct app code uses the structured logger.
- **Boundary imports**:
  - Catch named, default, and namespace imports (`import { db as database }`, `import * as server`) when guarding server-only modules from client components.
- **Baseline ignore for legacy adoption**:
  - Track pre-existing offending files in an explicit temporary ignore array so new files pass immediately and old files burn down predictably.

## 3. Stack-Specific Focus

### TypeScript (Shared)
- Enable focused async correctness rules (`no-floating-promises`, `no-misused-promises`) in a typed ESLint config (`projectService: true` or `tsconfig.json`) when the repo can afford typed linting.
- Keep `tsc --noEmit` as the source of truth for types; don't duplicate type errors in lint.

### Next.js (App Router / Pages)
- Guard server-only modules (`db`, secret env helpers, Node-only SDKs) from being imported into `"use client"` components.
- Keep Next.js official lint plugin active for `<img>`, `<Link>`, and hook rules.
- Treat Server Components and Client Components as natural file-size seams: extract interactive state into focused client subcomponents.

### React / TSX
- Enforce `react-hooks/rules-of-hooks` (error) and `react-hooks/exhaustive-deps` (warn/error once clean).
- When splitting large `.tsx` files, extract cohesive subcomponents or custom hooks (`use<Feature>`) instead of passing 10+ prop-drilled callbacks.

### Expo / React Native
- Use `eslint-config-expo` (or the repo's Expo-compatible flat config) as the base; preserve platform-specific file extensions (`.ios.tsx`, `.android.tsx`, `.web.tsx`).
- Avoid importing Node-only packages or web-only DOM APIs (`window`, `document`) in shared native code.
- Natural seams: screen container → presentational components, platform adapters, and navigation/data hooks.

## 4. Safe File-Size Refactor Checklist

1. Confirm the file exceeds the ceiling and has a real responsibility seam.
2. Record its public exports (names and types).
3. Extract one cohesive unit at a time; re-export from the original module if callers depend on it.
4. Run `lint`, `typecheck`, and relevant `test` commands.
5. Commit (or checkpoint) that single file before moving to the next.

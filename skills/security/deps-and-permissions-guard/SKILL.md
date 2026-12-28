---
name: deps-and-permissions-guard
description: Audit dependencies, lockfiles, install scripts, CSP/CORS, and least-privilege scopes (IAM/RLS/OAuth/tokens) via deterministic scan-deps.mjs + review. Use when adding/updating packages or permissions; not for OWASP code sinks (security-audit).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Dependencies & Permissions Guard (`/deps-guard`)

## Mission

Catch supply-chain, dependency-bloat, and over-permissioning risks early—starting with `scripts/scan-deps.mjs`, then checking lockfile hygiene, install hooks, and least-privilege scopes before packages or permissions ship.

## Scope & Boundaries

- **In scope (`security`)**:
  - `package.json` & lockfile hygiene (missing lockfile, floating `*`/`latest` ranges, risky `postinstall`/`preinstall` scripts, unpinned git/http deps, redundant heavy packages).
  - Least-privilege scopes (OAuth/API token scopes, CI `permissions:`, IAM policies, overly broad CORS/CSP).
- **Out of scope**:
  - Source-code injection/SSRF/auth logic audits (`security-audit`).
  - Auto-upgrading major dependency versions without owner approval.

## Workflow

1. **Run deterministic scanner first**:
   ```powershell
   node scripts/scan-deps.mjs <target-path>
   ```
   (Use `--summary` on monorepos with many packages.)
2. **Audit flagged hits manually**:
   - Inspect any `postinstall`/`preinstall` script, unpinned `latest`/`*` version, or `http:`/`git+` dependency source.
   - Check CI workflows (`.github/workflows/*.yml`) for explicit least-privilege `permissions:` and pinned action refs where relevant.
   - Check OAuth/API keys/RLS scopes to ensure no admin/wildcard scope leaks to client or routine jobs.
3. **Weigh bundle/hardware bloat**: Flag heavy packages added for trivial tasks that native JS/HTML/CSS solves cleanly.
4. **Emit compact report**: Lead with 1 micro-trace (`Deps guard: <PASS|BLOCKED> (<manifests> scanned, P0=<n>, P1=<n>)`), ranked findings (`file:line`), and minimal remediation.

## Constraints

- Never run `npm install`/`update` or modify lockfiles blindly without verifying the change and owner intent.
- Never print raw tokens/registry credentials found in `.npmrc` or env files.

## Completion Criteria

- `scripts/scan-deps.mjs` ran (or blocker noted honestly).
- Every `P0`/`P1` risk has exact file citation and minimal fix.

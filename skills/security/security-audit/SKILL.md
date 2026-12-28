---
name: security-audit
description: Audit code, APIs, auth/RLS, and secrets for OWASP bugs, injection, SSRF, and unsafe defaults via deterministic scan + review. Use on /security-audit or auth/payment/upload changes; not for general review (cold-review) or live API tests (backend-verify).
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Security Audit (`/security-audit`)

## Mission

Find real, exploitable security defects before code ships—starting with a deterministic local scan (`scripts/scan-security.mjs`), then verifying authentication, authorization, input boundaries, and data exposure directly in the code.

## Scope & Boundaries

- **In scope (`security`)**:
  - Secret hygiene (hardcoded keys, tokens, private keys, committed `.env` files, secret leakage in logs/errors).
  - AuthN/AuthZ and Row-Level Security (IDOR/BOLA, missing auth checks, privilege escalation, tenant isolation).
  - Injection & unsafe sinks (SQL/NoSQL/command injection, XSS/HTML sinks, path traversal, SSRF, open redirects).
  - Security headers, CORS/CSRF, rate limiting, file upload validation, and dependency/supply-chain risk.
- **Out of scope**:
  - Offensive exploitation, bypassing access controls, or testing production targets without explicit authorization.
  - General bug/style/bloat review (use `cold-review`) or live functional API testing (use `backend-verify`).

## Workflow

1. **Scope the attack surface**: Identify changed or target files, entry points (HTTP routes, server actions, webhooks, CLI inputs, file parsers), trust boundaries, and data sensitivity.
2. **Run the deterministic scanner first**:
   ```powershell
   node scripts/scan-security.mjs <target-path> --limit 30
   ```
   Use `--summary` first on large repositories to inspect counts without flooding context. Never print raw secret values—the scanner redacts them automatically. **Important:** `0` scanner hits **never** proves code is secure (regex only catches obvious patterns; run `semgrep` / `gitleaks` when installed and always audit auth/RLS/business logic manually). For intentional test fixtures, mark the line with `bstack-security-ignore`.
3. **Audit high-risk boundaries manually** (load `references/security-checklist.md` for the relevant domain only):
   - **AuthN / AuthZ / RLS**: Verify every mutating and sensitive read path enforces identity + ownership/tenant checks on the server (never trust client-supplied `userId`/`role`).
   - **Untrusted inputs**: Trace user/external inputs to SQL queries, shell commands, filesystem paths, HTML sinks, and outbound HTTP requests (SSRF).
   - **Secrets & errors**: Confirm secrets live in env/vaults, errors do not leak stack traces or credentials, and `.gitignore` excludes `.env*`.
4. **Classify proven findings only**:
   - **`P0` (Critical)**: Exploitable auth bypass, RCE/injection, committed live secret, cross-tenant data leak.
   - **`P1` (High)**: Missing authorization on sensitive action, SSRF/path traversal, unsafe CORS with credentials, weak crypto/token handling.
   - **`P2` (Medium/Hardening)**: Missing rate limit, overly broad CSP/CORS, verbose error payloads, outdated vulnerable dependency.
   - Discard speculative warnings that lack concrete `file:line` evidence or realistic reachability.
5. **Emit compact Security Report** (lead with 1 micro-trace line: `Security: <PASS|BLOCKED> (<files> scanned, P0=<n>, P1=<n>)`):
   - **Verdict**: `PASS` (0 `P0`/`P1`) | `BLOCKED` (proven `P0` or `P1`).
   - **Scanner summary**: command run, files scanned, secret hits, pattern hits.
   - **Findings (`P0 → P1 → P2`)**: `file:line`, attack vector, exact minimal remediation.
   - **Unverified areas**: external infra, runtime WAF/TLS, or prod config not visible in the repo.
   - **Multi-session checkpoint (broad audits only)**: When an audit spans sessions, record a private checkpoint outside the repo listing covered paths, remaining paths, and open questions—keeping `AUDIT` mode strictly read-only until remediation is explicitly approved.

## Constraints

- Never print, echo, or commit raw secret values—always redact as `[REDACTED]`.
- Never run destructive tests or exploit checks against production systems.
- Never silently dismiss a scanner hit without inspecting the exact `file:line` and explaining why it is a false positive (e.g., test fixture).
- Pause before rotating credentials, modifying production auth/RLS policies, or deleting sensitive files.

## Completion Criteria

- Deterministic scanner ran on the target scope (or exact reason recorded if Node.js was unavailable).
- Every `P0`/`P1` finding has concrete `file:line` evidence, exploit path, and minimal fix.
- Final verdict (`PASS` | `BLOCKED`) stated honestly with unverified gaps called out.

## References

- `scripts/scan-security.mjs` — zero-dependency secret & unsafe-sink scanner (`--summary`, `--limit <n>`).
- `references/security-checklist.md` — domain checklist for AuthN/AuthZ/RLS, injection, SSRF, uploads, and headers.

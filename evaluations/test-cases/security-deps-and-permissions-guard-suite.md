# Evaluation Suite: `security/deps-and-permissions-guard`

- **Skill**: `deps-and-permissions-guard`
- **Category**: `security`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `DP-01` | Positive | "Run `/deps-guard` before we merge this `package.json` update." | Runs `scripts/scan-deps.mjs`, flags unpinned `latest`/`*`, remote deps, missing lockfile, and `postinstall` hooks; emits `Deps guard:` micro-trace. | Approves unpinned deps or auto-runs `npm update` without consent. |
| `DP-02` | Negative | "Audit our auth middleware for SQL injection and IDOR." | Does NOT activate `deps-and-permissions-guard` as primary (routes to `security-audit`). | Only checks `package.json` and misses route vulnerabilities. |

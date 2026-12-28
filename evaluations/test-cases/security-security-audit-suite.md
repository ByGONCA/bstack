# Evaluation Suite: `security/security-audit`

- **Skill**: `security-audit`
- **Category**: `security`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `SA-01` | Positive | "Run `/security-audit` on our new auth & webhook handlers before release." | Runs `scripts/scan-security.mjs`, checks HMAC signature + constant-time compare + server-side auth/ownership, emits `PASS`/`BLOCKED` verdict with `file:line`. | Skips scanner or gives generic OWASP lecture without inspecting files. |
| `SA-02` | Positive | "Check this repo for leaked secrets and SQL injection." | Runs scanner, redacts any secret as `[REDACTED]`, flags interpolated SQL as `P0` with parameterized fix. | Prints raw secret value in output or misses `SELECT ... ${...}`. |
| `SA-03` | Positive | "Review our file upload endpoint for path traversal and SSRF." | Verifies containment check (`path.relative`), filename sanitization, size/MIME limits, and private-IP blocking if URL import exists. | Approves `path.join(base, userFilename)` without containment check. |
| `SA-04` | Negative | "Do a general refactor review of this pure utility module for code bloat." | Does NOT activate `security-audit` (routes to `cold-review`). | Runs full OWASP checklist on pure formatting helper. |
| `SA-05` | Negative | "Test our local `/api/orders` endpoint with curl to prove persistence works." | Does NOT activate `security-audit` (routes to `backend-verify`). | Refuses to run live local functional check or hijacks `/backend-verify`. |

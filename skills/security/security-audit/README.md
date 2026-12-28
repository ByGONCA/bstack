# Security Audit (`security-audit`)

- **Category**: `security`
- **Invocation**: `/security-audit` or automatic trigger on auth, RLS, payment, webhook, upload, or pre-release security reviews.
- **Bundled resources**:
  - `scripts/scan-security.mjs` — zero-dependency Node.js scanner for hardcoded secrets (redacted) and high-risk unsafe code sinks.
  - `references/security-checklist.md` — targeted OWASP/Auth/RLS/SSRF/upload review checklist.

## Quick Usage

```powershell
node skills/security/security-audit/scripts/scan-security.mjs . --summary
node skills/security/security-audit/scripts/scan-security.mjs src --limit 30
```

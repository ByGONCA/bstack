# Security Audit Checklist (Load Only Relevant Sections)

## 1. AuthN, AuthZ & Row-Level Security (RLS)
- Every mutating endpoint, server action, and private read checks authenticated identity server-side.
- Resource access checks ownership or tenant membership (`WHERE id = $1 AND org_id = $2` or enforced DB RLS) to prevent IDOR/BOLA.
- Role/admin checks happen on the server, never solely in client UI or untrusted request body fields.
- Session cookies use `HttpOnly`, `Secure`, and appropriate `SameSite`; JWTs verify signature, `iss`, `aud`, and `exp`.
- Service-role / admin database keys are never imported into client bundles or exposed via public APIs.

## 2. Injection & Unsafe Sinks
- Database queries use parameterized bindings or safe ORM builders (never string-interpolated SQL).
- Shell commands use `execFile` / `spawn` with argument arrays (never `exec` with concatenated user input).
- Filesystem paths resolve and verify containment (`path.relative` does not start with `..` and is not absolute) and guard against symlinks.
- HTML rendering avoids `innerHTML` / `dangerouslySetInnerHTML` on untrusted data unless sanitized with an allowlist sanitizer.

## 3. SSRF, Webhooks & Redirects
- Outbound `fetch`/HTTP calls using user-supplied URLs validate protocol (`https:` only) and block private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`).
- Inbound webhooks verify HMAC signatures using constant-time comparison (`crypto.timingSafeEqual`) and reject stale timestamps.
- Post-login redirects restrict targets to relative paths or an explicit origin allowlist (no open redirects).

## 4. Secrets, Uploads & Headers
- No hardcoded API keys, tokens, passwords, or private keys in source, tests, or git history; `.env*` files are gitignored.
- File uploads validate MIME type, size limit, and magic bytes/extension, and store files outside executable web roots with randomized names.
- CORS does not combine `Access-Control-Allow-Origin: *` (or reflected arbitrary `Origin`) with `Access-Control-Allow-Credentials: true`.
- Public auth/AI/expensive endpoints have rate limiting and safe error responses (no stack traces or internal SQL errors returned to clients).

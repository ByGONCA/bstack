# Cold Review Specialist Lenses

Pick **1–4** lenses based on the risk of the target artifact. Keep every lens **read-only** and focused strictly on its domain so findings stay sharp and non-overlapping.

## 1. Bug & Edge-Case Hunter
- Off-by-one errors, null/undefined/empty/zero/negative inputs, stale closures, race conditions.
- Broken state transitions, partial failures leaving inconsistent state, mutation of shared objects.
- Assumptions that hold only for the happy path or one OS/locale/encoding.

## 2. Error & Failure-Path Auditor
- Swallowed exceptions, silent fallbacks returning misleading success/empty data.
- Missing timeouts, retries without idempotency, leaked resources/handles/listeners.
- Error messages that hide root cause or leak sensitive internal data.

## 3. Security & Boundary Checker
- Unvalidated external input at boundaries (HTTP, CLI, files, env, DB, LLM output).
- Auth/authorization bypasses, path traversal, injection (SQL/shell/template/XSS), SSRF.
- Secrets, tokens, or PII logged, hardcoded, or written to unsafe outputs.

## 4. Test & Verification Skeptic
- Tests asserting implementation details instead of observable behavior.
- Tautological assertions or overly mocked paths that pass even when real code breaks.
- Missing regression test for the exact bug/requirement under review.
- Claims of "verified" without proof against the real artifact.

## 5. Simplicity & Bloat Reviewer
- Dead code, unused parameters, speculative abstractions, one-caller wrappers.
- Duplicated logic that diverges easily or hides invariants across files.
- Changes outside the requested scope or over-defensive guards for impossible internal states.

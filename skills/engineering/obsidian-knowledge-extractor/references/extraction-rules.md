# Extraction Rules & Provenance Reference

Load this file only when deciding borderline durability, formatting provenance, or resolving conflicting/unverified findings.

## 1. Durability Filter

| Save (Durable) | Discard (Ephemeral) |
|---|---|
| **Standing user directive / preference** (*"always/never do X"*, workflow rule) | One-off task instruction valid only for this single turn |
| **User correction** preventing a repeated AI mistake | Routine formatting or typo fixes |
| Architectural decision & rejected alternatives | Step-by-step failed debug dead ends with no lesson |
| Non-obvious bug root cause + prevention rule | Temporary local logs or command retries |
| Verified contract, constraint, or security boundary | Information already obvious in code comments/git diff |
| Project status change or new dependency | Restating the prompt or creating a "Task Summary" note |
| Reusable pattern sanitized for Global Knowledge | Raw conversational chat dumps |

## 2. Provenance Markers

Record only what is actually known:
- **Source**: repo path, commit hash, doc URL, or test command result.
- **Date**: ISO 8601 (`YYYY-MM-DD`).
- **Confidence**: `verified` (executed/observed), `user-provided`, `decided`, `assumption`, `recommendation`, or `unresolved`.
- **Decision-maker**: name/role only when explicitly known.

Never promote an `assumption` or `recommendation` to `verified`.

## 3. Global vs Project Promotion Gate

Before proposing an update to a Global Vault:
1. Strip project names, private endpoints, client rules, credentials, and internal metrics.
2. Confirm the insight is genuinely reusable across unrelated projects.
3. Require explicit user authorization before moving content from a Project Vault into a Global Vault.

## 4. Handling Conflicting or Unverified Findings

- If new evidence contradicts an existing canonical note: keep both visible, cite timestamps and sources, mark the tension `unresolved`, and ask the owner before rewriting settled decisions.
- If a test or runtime behavior was not executed: label it `unverified` explicitly.

## 5. Immutable Raw Sources

Never rewrite raw external source files (transcripts, clips, PDFs in `raw/` or `Sources/`). Distill insights into canonical synthesized notes and link back to the raw source for provenance.

## 6. Mistakes & Anti-Patterns Ledger (`Mistakes & Anti-Patterns.md`)

Keep recurring AI mistakes in **one** canonical file per project vault (reuse existing `Gotchas.md` / `Lessons Learned.md` if present). Use concrete, executable `Don't` vs `Do` entries — never vague diary prose:

```markdown
## [M-001] <Short mistake title>
- **Date:** YYYY-MM-DD | **Area:** <domain> | **Status:** active | promoted-to-lint | archived
- **Don't:** <exact banned pattern/mistake>
- **Do:** <exact preferred pattern>
- **Why:** <1-line symptom/impact>
- **Check:** <test, lint, command, or manual gate>
```

**Anti-rot rules:**
- Log only **reusable** patterns (never one-off typos or temporary env glitches).
- Cap active entries at **15–20**; archive obsolete entries immediately.
- **Strike 2 promotion:** If the same mistake happens twice despite being logged, promote it into a deterministic test, lint, or script and set `Status: promoted-to-lint`.

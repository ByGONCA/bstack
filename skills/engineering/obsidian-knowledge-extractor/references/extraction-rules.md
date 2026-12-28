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

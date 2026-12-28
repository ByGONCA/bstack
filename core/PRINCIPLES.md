# Bstack Core Principles

These principles govern how Bstack is designed, maintained, and how future skills should guide AI agents. They are shared standards, not individual skills.

## 1. Evidence Over Assumptions
Ground decisions, diagnoses, and documentation in direct observation of files, tool outputs, official specifications, and executed checks. Label inferences and guesses explicitly when direct verification is unavailable.

## 2. Root Causes Over Superficial Fixes
Trace failures back to the earliest point where behavior diverged from expectation and fix the cause there. Add defensive guards only for genuinely valid boundary conditions.

## 3. Behavioral Testing Over Implementation Testing
Assert observable behavior that callers and users depend on. Tests should fail when required behavior breaks and keep passing when internal structure is refactored cleanly.

## 4. Minimal and Deliberate Changes
Prefer the smallest coherent design that solves the real problem. Avoid speculative abstractions, premature frameworks, unnecessary dependencies, and unrelated edits.

## 5. Security by Default
Never commit secrets, credentials, or tokens. Validate external inputs and configuration at boundaries. Avoid destructive file operations and keep platform installations non-destructive.

## 6. Explicit Uncertainty
When requirements, platform behaviors, or runtime outcomes are unknown or unverified, state that clearly instead of guessing or presenting planned behavior as complete.

## 7. Reproducible Verification
Prefer scripted, deterministic checks that any reviewer or future agent can rerun on Windows, macOS, or Linux. Keep verification evidence tied to the actual artifact.

## 8. Context Preservation
Keep skill metadata compact so discovery stays cheap, and keep heavy reference material separate for on-demand loading (progressive disclosure). Do not duplicate the same rules across many files.

## 9. Efficient Use of Agents and Tokens
Use direct execution for straightforward work. Delegate to subagents only when context isolation, parallel execution, or independent verification provides measurable benefit.

## 10. No Fabricated Success Claims
Never report a test, link check, or installation as passing unless it was actually executed and its output inspected.

## 11. Compact Observable Traces
Whenever a skill takes a meaningful action (vault recall/update, subagent dispatch, research pass, security/migration/verification gate), emit a **single concise trace line** (~8–18 tokens) showing *what happened and why*—natural and pleasant to read, never verbose banners or token-wasting logs (e.g., `Obsidian: updated <path> — <why>`, `Subagent: <role> (<model/tier>, read-only) — <scope>`, `Security: PASS (<files> scanned)`). Skip traces on trivial no-op turns.

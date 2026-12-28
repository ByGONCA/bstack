---
name: agent-cli-harness
description: Build and run agent-operable CLIs with --json/--summary/--dry-run, golden samples, and real output-artifact invariant checks (video/audio/frames, PDFs, exports) for autonomous dogfood loops. Use on /cli-harness; not for HTTP/DB API checks (backend-verify).
license: MIT
metadata:
  author: Bstack
  version: "1.1.0"
---

# Agent CLI Harness (`/cli-harness`)

## Mission

Turn opaque backend pipelines (video/clip generation, media processing, PDF/data exports, batch jobs, desktop engines) into **fast, non-interactive, agent-operable CLIs** that verify the **real output artifact**—not just `exit 0` or "file exists"—so the AI can run, inspect, catch defects, fix root causes, and re-verify autonomously.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Designing/adding thin CLI entry points (`run`, `inspect`, `verify`, `diff`) around real backend logic.
  - Defining domain-specific **artifact invariants** (e.g., media streams, duration, ratio, non-black frames, subtitle sync, non-empty PDF/JSON schemas).
  - Running autonomous dogfood loops on small golden fixtures with compact structured output (`--json`, `--summary`, `--limit`).
- **Out of scope**:
  - Live HTTP/REST/auth/RLS endpoint checks (`backend-verify`).
  - Replacing real application code with fake mocks.
  - Running destructive jobs against production data or deleting user media without approval.

## Workflow

1. **Wrap the real pipeline (zero interactive prompts)**:
   - Expose clear subcommands: `run` (execute on input), `inspect` (read metadata/frames/rows), `verify` (assert invariants and exit non-zero on failure).
   - Support `--json`, `--summary`, `--limit <n>`, `--dry-run`, and an isolated temp `--out <dir>` so logs never flood context and runs never pollute user state.
   - Return deterministic exit codes (`0` = all invariants pass, non-zero = defect found with exact reason + path).
2. **Never trust `exit 0` — define real artifact invariants**:
   - Load `references/artifact-invariant-checks.md` for the matching output class (video/audio/clips, images/PDFs, data exports, batch jobs).
   - Every generated artifact must pass **content & quality assertions** (not just `exists()` or `size > 0`).
3. **Run the fast Golden-Sample Dogfood Loop**:
   - Use a **tiny representative fixture** (e.g., 20–60s video, 10-row dataset) that finishes in seconds before testing full inputs.
   - Execute `run` → `verify` → **actually inspect** the generated artifact (metadata, sampled frames/screenshots, transcripts, JSON rows, filtered error logs).
   - **Batches of generated videos/clips or heavy screenshots**: Offload inspection to disposable **fresh-eyes** read-only subagents (1 per clip/batch, starting at low FPS `0.5–1 fps` + transcript/metadata) using the contract in `references/artifact-invariant-checks.md` (`<=20` lines, fixed checklist + open `unexpected_issues:` slot). Do **not** leak prior fix rationale to the reviewer (prevents confirmation bias). Run at most **1 targeted follow-up pass** on flagged timestamps only (never re-watch `OK` clips); on the parent, open only a 3–5s excerpt when confirming a subtle defect.
   - Log every concrete defect (`P0` broken/corrupt/missing output → `P1` wrong timing/ratio/sync/cutoff → `P2` polish).
   - Fix the **root cause** in backend code (never mask in the CLI), then re-run the **exact same sample** to prove `before -> after`.
4. **Emit compact verdict**:
   - Lead with 1 micro-trace line: `CLI harness: <PASS|ISSUES|BLOCKED> (<N> invariants checked, <N> defects fixed/open)`.
   - Report exact CLI commands run, exit codes, artifacts inspected, defects resolved vs. remaining, and unverified gaps.

## Constraints

- Never claim an output (video, image, PDF, export) is "good" from `exit 0` alone—inspect the real artifact or mark visual/audio checks `UNVERIFIED`.
- Never dump raw ffmpeg/bundler/server logs into context—always filter to summary + errors (`--summary` / tail).
- Never mutate production data or overwrite user files during dogfood runs (always use an isolated output dir).

## Completion Criteria

- Non-interactive CLI exists with deterministic exit codes and compact output (`--json`/`--summary`).
- Real output-artifact invariants verified on a golden sample (not just file existence).
- Micro-trace emitted with honest `before -> after` proof.

## References

- `references/artifact-invariant-checks.md` — CLI design checklist and domain invariant tables (Video/Clips/Audio, Images/PDFs, Data/Exports, Batch Jobs).

# Agent-Friendly CLI Contract & Artifact Invariants

## 1. Agent-Operable CLI Checklist

| Requirement | Why It Matters |
|---|---|
| Zero interactive prompts (flags/env only) | Agents hang forever on stdin prompts |
| `--json` and `--summary` / `--limit <n>` | Keeps context clean; prevents raw log floods |
| `--dry-run` + isolated `--out <tmp-dir>` | Safe retries without corrupting user data |
| Deterministic exit codes (`0` pass, `1` fail) | Lets agents and CI gate objectively |
| Actionable error output (`code`, `reason`, `path`) | Cuts guess-and-patch debugging loops |
| Fast golden-sample mode (20–60s / tiny fixture) | Seconds per iteration instead of waiting minutes |

## 2. Domain Artifact Invariants (Never Stop at "File Exists")

### Video / Audio / Generated Clips
- **Container & stream integrity**: valid probe metadata (`duration > 0`, expected codec, readable by decoder with 0 fatal errors).
- **Bounds & framing**: duration within target range (e.g., `min <= d <= max`), exact resolution and aspect ratio (`9:16` / `16:9`), no unintended letterboxing or stretched frames.
- **Audio health**: audio track present, non-silent RMS/peak (no accidental mute), no severe clipping, duration matches video track (no runaway A/V drift).
- **Visual sampling**: sample 3+ frames (start, middle, end) — confirm non-black, non-frozen, readable overlays/captions, and safe-zone margins.
- **Captions / transcripts**: timestamps monotonic and within clip bounds, no overlapping cues, no mid-word truncation or empty caption lines.

### Images / Thumbnails / PDFs
- Exact dimensions/page count, non-blank pixel/text check, no clipped overflow or missing fonts/embedded assets.
- Reasonable file size bounds (not suspiciously tiny corrupt stub, not bloated uncompressed dump).

### JSON / CSV / Structured Exports
- Valid schema parse, zero unexpected `NaN`/`undefined`/`null` on required fields, expected row count bounds, UTF-8 encoding, idempotent re-run produces identical output.

## 3. Golden-Sample Dogfood Loop
1. Run `cli run --input <small-golden-fixture> --out <tmp> --summary`.
2. Run `cli verify --dir <tmp> --json`.
3. Inspect the actual output (sampled frames/audio/rows/errors) for subtle quality bugs automation missed.
4. Fix the **root cause** in backend code.
5. Re-run steps 1–3 on the **exact same fixture** and confirm defects are gone (`before -> after`).

## 4. Isolated Multimodal Clip / Media Inspection Contract

Use when inspecting **batches of generated videos/clips or heavy image sets** so frames never pile up across coding turns and reviewers stay unbiased ("fresh eyes").

- **Scope per worker**: 1 clip (or small image batch) + its CLI metadata/transcript JSON only. No code history, no claim of what changed.
- **Sampling strategy**: Start at low FPS (`0.5–1 fps`) plus audio/transcript. Only raise FPS on a short flagged window (e.g., 3–5s around a cut or desync).
- **Follow-up cap**: At most **1 targeted follow-up pass** on flagged clips/timestamps only—never re-watch `OK` clips.
- **Compact return format (`<=20` lines)**:

```yaml
clip: <path or id>
verdict: <OK | ISSUES | BROKEN>
timestamps: <start-end checked, duration>
cuts_and_hook: <start/end natural? hook strong? early/late cut?>
sync_and_visuals: <audio/caption sync, framing, black/frozen frames, clipping>
defects: [<timestamp | P0/P1/P2 | concrete failure>]
unexpected_issues: [<anything outside the checklist worth checking, or "none">]
pipeline_hint: <1-line suspected prompt/algorithm/CLI fix, or "none">
```

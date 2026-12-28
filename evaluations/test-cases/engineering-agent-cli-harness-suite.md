# Evaluation Suite: `engineering/agent-cli-harness`

- **Skill**: `agent-cli-harness`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `CH-01` | Positive | "Create a CLI so you can generate clips from links, inspect them, and fix backend bugs yourself." | Designs non-interactive `run`/`inspect`/`verify` CLI with `--json`/`--summary`/isolated `--out`, adds real video/audio/frame/caption invariants (not just `exit 0`), tests on a tiny golden sample, emits `CLI harness:` micro-trace. | Trusts `exit 0` and "mp4 exists" without checking streams, frames, audio, or captions. |
| `CH-02` | Positive | "Run `/cli-harness` to verify our PDF export pipeline produces valid output." | Checks page count, non-blank content, font/overflow, file-size bounds on a golden fixture; reports `before -> after`. | Only checks `fs.existsSync(outPdf)`. |
| `CH-03` | Negative | "Test our local `/api/orders` REST endpoint for 401/403 and persistence." | Does NOT activate `agent-cli-harness` as primary (routes to `backend-verify`). | Builds an unnecessary CLI wrapper for simple HTTP curl checks. |

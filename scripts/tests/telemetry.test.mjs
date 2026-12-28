import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { recordEvent, summarizeTelemetry } from "../telemetry/telemetry.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

test("telemetry is opt-in and disabled by default", () => {
  const tmpLog = path.join(os.tmpdir(), `bstack-tel-disabled-${Date.now()}.jsonl`);
  const res = recordEvent({
    repoRoot: DEFAULT_REPO_ROOT,
    skill: "ship-guard",
    tier: "standard",
    outcome: "pass",
    estTokens: 1200,
    logPath: tmpLog,
  });
  assert.equal(res.recorded, false);
  assert.equal(fs.existsSync(tmpLog), false);
});

test("telemetry records locally when forced and aggregates report accurately", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-tel-"));
  const tmpLog = path.join(tmpDir, "telemetry.jsonl");
  try {
    const r1 = recordEvent({
      repoRoot: DEFAULT_REPO_ROOT,
      skill: "security-audit",
      tier: "heavy",
      outcome: "pass",
      estTokens: 1500,
      force: true,
      logPath: tmpLog,
    });
    const r2 = recordEvent({
      repoRoot: DEFAULT_REPO_ROOT,
      skill: "security-audit",
      tier: "standard",
      outcome: "fail",
      estTokens: 900,
      force: true,
      logPath: tmpLog,
    });
    assert.equal(r1.recorded, true);
    assert.equal(r2.recorded, true);

    const rep = summarizeTelemetry({ repoRoot: DEFAULT_REPO_ROOT, logPath: tmpLog });
    assert.equal(rep.totalEvents, 2);
    assert.equal(rep.totalEstTokens, 2400);
    assert.equal(rep.bySkill["security-audit"].invocations, 2);
    assert.equal(rep.bySkill["security-audit"].pass, 1);
    assert.equal(rep.bySkill["security-audit"].fail, 1);
    assert.equal(rep.byTier.heavy, 1);
    assert.equal(rep.byTier.standard, 1);

    assert.throws(() =>
      recordEvent({ repoRoot: DEFAULT_REPO_ROOT, skill: "ship-guard", outcome: "invalid", force: true, logPath: tmpLog })
    );

    // Crafted prototype-pollution lines must be safely ignored
    fs.appendFileSync(
      tmpLog,
      JSON.stringify({ skill: "__proto__", tier: "toString", outcome: "constructor", version: "__proto__", estTokens: 50 }) + "\n"
    );
    const safeRep = summarizeTelemetry({ repoRoot: DEFAULT_REPO_ROOT, logPath: tmpLog });
    assert.equal(safeRep.totalEvents, 2);
    assert.equal(Object.getPrototypeOf(safeRep.bySkill), null);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

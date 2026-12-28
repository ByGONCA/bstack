import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SCAN_SCRIPT = path.resolve("skills/security/security-audit/scripts/scan-security.mjs");

test("scan-security.mjs passes on a clean directory and rejects invalid --limit", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-sec-clean-"));
  try {
    fs.writeFileSync(path.join(dir, "app.mjs"), "export const sum = (a, b) => a + b;\n", "utf8");
    const out = execFileSync(process.execPath, [SCAN_SCRIPT, dir, "--summary"], { encoding: "utf8" });
    const report = JSON.parse(out);
    assert.equal(report.counts.secretHits, 0);
    assert.equal(report.counts.envFiles, 0);
    assert.equal(report.counts.sinkHits, 0);

    assert.throws(() => execFileSync(process.execPath, [SCAN_SCRIPT, dir, "--limit", "bad"], { encoding: "utf8", stdio: "pipe" }));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("scan-security.mjs redacts secrets, flags .env and P0/P1 sinks, and exits non-zero", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-sec-dirty-"));
  const fakeKey = "sk-proj-1234567890abcdefghijklmnop";
  try {
    fs.writeFileSync(path.join(dir, ".env"), `OPENAI_API_KEY=${fakeKey}\n`, "utf8");
    fs.writeFileSync(
      path.join(dir, "route.js"),
      [
        "const q = `SELECT * FROM users WHERE id = ${userId}`;",
        "const fn = eval(userInput);",
        'document.getElementById("x").innerHTML = data;',
      ].join("\n"),
      "utf8"
    );
    let stdout = "";
    try {
      execFileSync(process.execPath, [SCAN_SCRIPT, dir], { encoding: "utf8" });
      assert.fail("Expected non-zero exit when secrets, .env, and P0 sinks are present");
    } catch (err) {
      stdout = err.stdout;
    }
    const report = JSON.parse(stdout);
    assert.equal(report.secretHits.length, 1);
    assert.equal(report.secretHits[0].value, "[REDACTED]");
    assert.equal(stdout.includes(fakeKey), false);
    assert.deepEqual(report.envFiles, [".env"]);
    assert.equal(report.sinkHits.some((s) => s.rule === "sql-template-interpolation" && s.severity === "P0"), true);
    assert.equal(report.sinkHits.some((s) => s.rule === "dynamic-eval" && s.severity === "P1"), true);
    assert.equal(report.sinkHits.some((s) => s.rule === "html-injection-sink" && s.severity === "P1"), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

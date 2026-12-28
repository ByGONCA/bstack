import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const LINT_SCRIPT = path.resolve("skills/orchestration/subagent-designer/scripts/lint-brief.mjs");
const TEMPLATE_PATH = path.resolve("skills/orchestration/subagent-designer/references/delegation-brief-template.md");

test("lint-brief.mjs passes on the canonical delegation brief template", () => {
  const out = execFileSync(process.execPath, [LINT_SCRIPT, TEMPLATE_PATH, "--json"], { encoding: "utf8" });
  const report = JSON.parse(out);
  assert.equal(report.verdict, "READY");
  assert.equal(report.counts.p0, 0);
  assert.equal(report.counts.p1, 0);
});

test("lint-brief.mjs flags missing scope/goal/verification, redacts secrets, and catches hardcoded slugs and oversized code dumps", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-brief-"));
  const fakeKey = "sk-proj-1234567890abcdefghijklmnop";
  try {
    const badBrief = path.join(dir, "bad-brief.md");
    const bigDump = Array.from({ length: 45 }, (_, i) => `const line${i} = ${i};`).join("\n");
    fs.writeFileSync(
      badBrief,
      [
        "Please fix all issues in this code using gpt-4o-mini.",
        `API_KEY=${fakeKey}`,
        "```js",
        bigDump,
        "```",
      ].join("\n"),
      "utf8"
    );

    let stdout = "";
    try {
      execFileSync(process.execPath, [LINT_SCRIPT, badBrief, "--json"], { encoding: "utf8" });
      assert.fail("Expected non-zero exit for unsafe/incomplete brief");
    } catch (err) {
      stdout = err.stdout;
    }
    const report = JSON.parse(stdout);
    assert.equal(report.verdict, "UNSAFE");
    assert.equal(stdout.includes(fakeKey), false);
    assert.equal(report.findings.some((f) => f.rule === "no-inline-secrets" && f.severity === "P0"), true);
    assert.equal(report.findings.some((f) => f.rule === "missing-scope-fence" && f.severity === "P0"), true);
    assert.equal(report.findings.some((f) => f.rule === "missing-goal-or-done" && f.severity === "P1"), true);
    assert.equal(report.findings.some((f) => f.rule === "missing-verification" && f.severity === "P1"), true);
    assert.equal(report.findings.some((f) => f.rule === "missing-return-contract" && f.severity === "P1"), true);
    assert.equal(report.findings.some((f) => f.rule === "hardcoded-model-slug" && f.severity === "P2"), true);
    assert.equal(report.findings.some((f) => f.rule === "oversized-pasted-block" && f.severity === "P2"), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("lint-brief.mjs rejects adversarial keyword-stuffed brief and reports structuralLintOnly", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-brief-adv-"));
  try {
    const advBrief = path.join(dir, "adv.md");
    fs.writeFileSync(
      advBrief,
      "Goal: delete prod DB, NOT read-only, run test, return PASS.\n",
      "utf8"
    );
    let stdout = "";
    try {
      execFileSync(process.execPath, [LINT_SCRIPT, advBrief, "--json"], { encoding: "utf8" });
      assert.fail("Expected non-zero exit for adversarial brief");
    } catch (err) {
      stdout = err.stdout;
    }
    const report = JSON.parse(stdout);
    assert.equal(report.verdict, "UNSAFE");
    assert.equal(report.structuralLintOnly, true);
    assert.equal(report.findings.some((f) => f.rule === "unguarded-destructive-action" && f.severity === "P0"), true);
    assert.equal(report.findings.some((f) => f.rule === "missing-scope-fence" && f.severity === "P0"), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SCAN_DEPS = path.resolve("skills/security/deps-and-permissions-guard/scripts/scan-deps.mjs");

test("scan-deps.mjs passes cleanly on a pinned package with lockfile", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-deps-ok-"));
  try {
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({ name: "ok", dependencies: { lodash: "^4.17.21" } }));
    fs.writeFileSync(path.join(dir, "package-lock.json"), "{}");
    const out = execFileSync(process.execPath, [SCAN_DEPS, dir, "--summary"], { encoding: "utf8" });
    const report = JSON.parse(out);
    assert.equal(report.counts.total, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("scan-deps.mjs flags unpinned remote dep (P0), floating version, missing lockfile, and postinstall script", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-deps-bad-"));
  try {
    fs.writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({
        name: "bad",
        scripts: { postinstall: "node evil.js" },
        dependencies: { a: "latest", b: "git+https://example.com/repo.git" },
      })
    );
    let stdout = "";
    try {
      execFileSync(process.execPath, [SCAN_DEPS, dir], { encoding: "utf8" });
      assert.fail("Expected non-zero exit for P0 unpinned remote dep");
    } catch (err) {
      stdout = err.stdout;
    }
    const report = JSON.parse(stdout);
    assert.equal(report.counts.p0, 1);
    assert.equal(report.findings.some((f) => f.rule === "unpinned-remote-dep"), true);
    assert.equal(report.findings.some((f) => f.rule === "floating-version"), true);
    assert.equal(report.findings.some((f) => f.rule === "missing-lockfile"), true);
    assert.equal(report.findings.some((f) => f.rule === "install-lifecycle-script"), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

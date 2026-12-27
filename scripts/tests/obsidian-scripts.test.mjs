import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const AUDIT_SCRIPT = path.resolve("skills/engineering/obsidian-vault-auditor/scripts/audit-vault.mjs");
const GRAPH_SCRIPT = path.resolve("skills/engineering/obsidian-graph-engine/scripts/graph-report.mjs");

function makeVault() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-obs-"));
  const w = (rel, text) => {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text, "utf8");
  };
  w("Home.md", "# Home\n- [[Auth]]\n- [[API]]\n");
  w("Auth.md", "---\ntype: architecture\n---\n# Auth\nSee [[API]].\nIgnore `[[code-only]]`.\n");
  w("API.md", "---\ntype: engineering\ndepends_on:\n  - \"[[Auth]]\"\n---\n# API\nDepends on [[Auth]].\n");
  w("Orphan.md", "# Orphan\nNo inbound links.\n");
  return dir;
}

test("audit-vault.mjs reports exact counts, ignores code blocks, and flags broken links without printing secrets", () => {
  const vault = makeVault();
  const fakeKey = "sk-1234567890abcdefghijklmnop";
  fs.writeFileSync(path.join(vault, "Broken.md"), `Bad: [[Missing]]\nKey: ${fakeKey}\n`, "utf8");
  try {
    let stdout = "";
    try {
      execFileSync(process.execPath, [AUDIT_SCRIPT, vault], { encoding: "utf8" });
      assert.fail("Expected non-zero exit when broken links and secret hits exist");
    } catch (err) {
      stdout = err.stdout;
    }
    const report = JSON.parse(stdout);
    assert.equal(report.brokenLinks.length, 1);
    assert.equal(report.brokenLinks[0].link, "[[Missing]]");
    assert.equal(report.secretHits.length, 1);
    assert.equal(report.secretHits[0].value, "[REDACTED]");
    assert.equal(stdout.includes(fakeKey), false);
    assert.equal(report.orphans.some((o) => o.file === "Orphan.md"), true);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

test("graph-report.mjs computes forward depends_on, reverseDependencies, hubs, and orphans", () => {
  const vault = makeVault();
  try {
    const out = execFileSync(process.execPath, [GRAPH_SCRIPT, vault], { encoding: "utf8" });
    const report = JSON.parse(out);
    assert.equal(report.nodeCount, 4);
    assert.deepEqual(report.reverseDependencies["Auth.md"], ["API.md"]);
    assert.equal(report.orphans.includes("Orphan.md"), true);
    assert.equal(report.deadEnds.includes("Orphan.md"), true);
    assert.equal(report.topHubs[0].totalDegree, 3);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

test("audit-vault.mjs rejects missing vault root, flags traversal paths in Navigation Map, and handles BOM .canvas", () => {
  const missing = path.join(os.tmpdir(), "bstack-does-not-exist-xyz");
  assert.throws(() => execFileSync(process.execPath, [AUDIT_SCRIPT, missing], { encoding: "utf8", stdio: "pipe" }));

  const vault = makeVault();
  try {
    fs.writeFileSync(path.join(vault, "Navigation Map.md"), "Outside: `../outside.md`\n", "utf8");
    fs.writeFileSync(path.join(vault, "Map.canvas"), "\uFEFF" + JSON.stringify({ nodes: [{ id: "a", type: "file", file: "Home.md", x: 0, y: 0, width: 100, height: 50 }], edges: [] }), "utf8");
    const out = execFileSync(process.execPath, [AUDIT_SCRIPT, vault], { encoding: "utf8" });
    const report = JSON.parse(out);
    assert.equal(report.missingNavPaths.some((p) => p.missingPath === "../outside.md"), true);
    assert.equal(report.invalidCanvases.length, 0);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

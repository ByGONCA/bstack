import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const AUDIT_SCRIPT = path.resolve("skills/engineering/obsidian-vault-auditor/scripts/audit-vault.mjs");
const GRAPH_SCRIPT = path.resolve("skills/engineering/obsidian-graph-engine/scripts/graph-report.mjs");
const CONTEXT_INDEX_SCRIPT = path.resolve("skills/engineering/obsidian-context-engineering/scripts/build-context-index.mjs");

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
    let stdout = "";
    try {
      execFileSync(process.execPath, [AUDIT_SCRIPT, vault], { encoding: "utf8" });
      assert.fail("Expected non-zero exit when Navigation Map has missing/traversal paths");
    } catch (err) {
      stdout = err.stdout;
    }
    const report = JSON.parse(stdout);
    assert.equal(report.missingNavPaths.some((p) => p.missingPath === "../outside.md"), true);
    assert.equal(report.invalidCanvases.length, 0);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

test("audit-vault.mjs accepts non-md embeds/canvas/subpath links, detects modern secrets, and rejects bad canvas nodes", () => {
  const vault = makeVault();
  try {
    fs.mkdirSync(path.join(vault, "Assets"), { recursive: true });
    fs.mkdirSync(path.join(vault, "Parent", "Subdir"), { recursive: true });
    fs.writeFileSync(path.join(vault, "Assets", "diagram.png"), "PNG", "utf8");
    fs.writeFileSync(path.join(vault, "Board.canvas"), JSON.stringify({ nodes: [{ id: "n1", type: "file", file: "Home.md" }], edges: [] }), "utf8");
    fs.writeFileSync(path.join(vault, "Parent", "Subdir", "Deep.md"), "# Deep\n", "utf8");
    fs.appendFileSync(path.join(vault, "Home.md"), "- ![[diagram.png]]\n- [[Board.canvas]]\n- [[Subdir/Deep]]\n", "utf8");

    const cleanOut = execFileSync(process.execPath, [AUDIT_SCRIPT, vault], { encoding: "utf8" });
    const cleanReport = JSON.parse(cleanOut);
    assert.equal(cleanReport.brokenLinks.length, 0);
    assert.equal(cleanReport.invalidCanvases.length, 0);

    // Modern OpenAI / Anthropic / GitHub PAT secrets + malformed canvas
    const projKey = "sk-proj-1234567890abcdefghijklmnop";
    const antKey = "sk-ant-api03-1234567890abcdefghijklmnop";
    const patKey = "github_pat_1234567890abcdefghijklmnop";
    fs.writeFileSync(path.join(vault, "Secrets.md"), `${projKey}\n${antKey}\n${patKey}\n`, "utf8");
    fs.writeFileSync(path.join(vault, "Bad.canvas"), JSON.stringify({ nodes: [{ type: "file" }], edges: [{ id: "e1" }] }), "utf8");

    let failOut = "";
    try {
      execFileSync(process.execPath, [AUDIT_SCRIPT, vault], { encoding: "utf8" });
      assert.fail("Expected non-zero exit on modern secrets and malformed canvas");
    } catch (err) {
      failOut = err.stdout;
    }
    const failReport = JSON.parse(failOut);
    assert.equal(failReport.secretHits.length, 3);
    assert.equal(failOut.includes(projKey), false);
    assert.equal(failOut.includes(antKey), false);
    assert.equal(failOut.includes(patKey), false);
    assert.equal(failReport.invalidCanvases.length, 1);
    assert.equal(failReport.invalidCanvases[0].issues.some((i) => i.includes("missing a 'file' path")), true);
    assert.equal(failReport.invalidCanvases[0].issues.some((i) => i.includes("Dangling fromNode")), true);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

test("graph-report.mjs ignores empty relation lists, caps typedRelations with --limit, tracks reverseRelations, and rejects invalid --limit", () => {
  const vault = makeVault();
  try {
    fs.writeFileSync(path.join(vault, "EmptyRel.md"), "---\ndepends_on: []\n---\n# Empty\n", "utf8");
    fs.writeFileSync(path.join(vault, "Impl.md"), "---\nimplements:\n  - \"[[Auth]]\"\n---\n# Impl\n", "utf8");
    const out = execFileSync(process.execPath, [GRAPH_SCRIPT, vault, "--limit", "1"], { encoding: "utf8" });
    const report = JSON.parse(out);
    assert.equal("EmptyRel.md" in report.typedRelations, false);
    assert.equal(Object.keys(report.typedRelations).length, 1);
    assert.equal(Object.keys(report.reverseDependencies).length, 1);
    assert.deepEqual(report.reverseRelations["Auth.md"].implements, ["Impl.md"]);

    assert.throws(() => execFileSync(process.execPath, [GRAPH_SCRIPT, vault, "--limit", "abc"], { encoding: "utf8", stdio: "pipe" }));
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

test("build-context-index.mjs ranks zero-scan --query results, skips Archive by default, renders markdown, and rejects bad --limit", () => {
  const vault = makeVault();
  try {
    fs.mkdirSync(path.join(vault, "99 - Archive"), { recursive: true });
    fs.writeFileSync(
      path.join(vault, "Auth.md"),
      '---\ntitle: Auth Strategy\ntype: architecture\nsummary: "JWT + RLS auth boundaries for multi-tenant APIs."\ntags: [auth, security]\n---\n# Auth\nDetails.\n',
      "utf8"
    );
    fs.writeFileSync(
      path.join(vault, "99 - Archive", "OldAuth.md"),
      '---\ntitle: Old Auth\nsummary: "Deprecated auth flow."\n---\n# Old\n',
      "utf8"
    );

    const qOut = execFileSync(process.execPath, [CONTEXT_INDEX_SCRIPT, vault, "--query", "auth security", "--limit", "3"], { encoding: "utf8" });
    const qReport = JSON.parse(qOut);
    assert.equal(qReport.notes[0].file, "Auth.md");
    assert.equal(qReport.notes[0].summary, "JWT + RLS auth boundaries for multi-tenant APIs.");
    assert.equal(qReport.notes.some((n) => n.file.includes("Archive")), false);

    const mdOut = execFileSync(process.execPath, [CONTEXT_INDEX_SCRIPT, vault, "--markdown", "--limit", "2"], { encoding: "utf8" });
    assert.match(mdOut, /# Context Index \(Auto-Generated\)/);
    assert.match(mdOut, /\| Path \| Type \| Status \| Lines \| 1-Line Summary \|/);

    assert.throws(() => execFileSync(process.execPath, [CONTEXT_INDEX_SCRIPT, vault, "--limit", "nope"], { encoding: "utf8", stdio: "pipe" }));
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
});

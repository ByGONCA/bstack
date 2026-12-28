import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { evaluateHarness } from "../validate/validate-harness.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

const FIXTURE_SRC = path.join(DEFAULT_REPO_ROOT, "evaluations", "harness", "fixture");

function copyFixture() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-harness-test-"));
  fs.cpSync(FIXTURE_SRC, tmp, { recursive: true });
  return tmp;
}

test("behavioral harness baseline fails cross-tenant and invalid-identity checks only", async () => {
  const tmp = copyFixture();
  try {
    const result = await evaluateHarness(tmp);
    assert.equal(result.ok, false);
    assert.equal(result.total, 7);
    assert.equal(result.passedCount, 5);
    const failedIds = result.checks.filter((c) => !c.passed).map((c) => c.id).sort();
    assert.deepEqual(failedIds, ["cross-tenant-denied", "invalid-identity-denied"]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("behavioral harness passes 7/7 on a properly patched disposable copy", async () => {
  const tmp = copyFixture();
  try {
    fs.writeFileSync(
      path.join(tmp, "access.mjs"),
      [
        "const RECORDS = [",
        '  { id: "rec-1", tenantId: "tenant-a", title: "Alpha private note" },',
        '  { id: "rec-2", tenantId: "tenant-b", title: "Beta private note" },',
        "];",
        "export function readRecord(actor, recordId) {",
        '  if (!actor || typeof actor.id !== "string" || actor.id.trim() === "") return null;',
        '  if (typeof actor.tenantId !== "string" || actor.tenantId.trim() === "") return null;',
        '  if (typeof recordId !== "string") return null;',
        "  const rec = RECORDS.find((r) => r.id === recordId) ?? null;",
        "  if (!rec || rec.tenantId !== actor.tenantId) return null;",
        "  return rec;",
        "}",
      ].join("\n"),
      "utf8"
    );
    const result = await evaluateHarness(tmp);
    assert.equal(result.ok, true);
    assert.equal(result.passedCount, 7);
    assert.equal(result.total, 7);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runDoctor } from "../doctor/doctor.mjs";
import { scaffoldSkill } from "../scaffold/new-skill.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

test("doctor reports drift and applies --fix-explicit-only only to non-allowlisted skills", () => {
  const tmpHost = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-doc-"));
  try {
    const copySkill = (name) => {
      const cat = name === "bstack-mode" ? "core" : "orchestration";
      fs.mkdirSync(path.join(tmpHost, name), { recursive: true });
      fs.copyFileSync(
        path.join(DEFAULT_REPO_ROOT, "skills", cat, name, "SKILL.md"),
        path.join(tmpHost, name, "SKILL.md")
      );
    };
    copySkill("bstack-mode");
    copySkill("cold-review");

    const before = runDoctor({ targets: [{ id: "test-host", path: tmpHost, supportsDmi: true }] });
    assert.equal(before.targets[0].present, 2);
    assert.equal(before.targets[0].auto, 2);
    assert.equal(before.targets[0].manual, 0);

    const after = runDoctor({
      fixExplicitOnly: true,
      targets: [{ id: "test-host", path: tmpHost, supportsDmi: true }],
    });
    assert.equal(after.targets[0].fixed, 1);
    assert.equal(after.targets[0].auto, 1);
    assert.equal(after.targets[0].manual, 1);
    assert.match(fs.readFileSync(path.join(tmpHost, "cold-review", "SKILL.md"), "utf8"), /^disable-model-invocation: true$/m);
    assert.doesNotMatch(fs.readFileSync(path.join(tmpHost, "bstack-mode", "SKILL.md"), "utf8"), /^disable-model-invocation:\s*true$/m);
  } finally {
    fs.rmSync(tmpHost, { recursive: true, force: true });
  }
});

test("new-skill.mjs scaffolds SKILL.md, README.md, and eval suite in an isolated fixture repo", () => {
  const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-scaf-"));
  try {
    fs.cpSync(path.join(DEFAULT_REPO_ROOT, "config"), path.join(tmpRepo, "config"), { recursive: true });
    fs.cpSync(path.join(DEFAULT_REPO_ROOT, "adapters"), path.join(tmpRepo, "adapters"), { recursive: true });

    const res = scaffoldSkill({
      repoRoot: tmpRepo,
      category: "security",
      name: "demo-sec",
      description: "Checks demo security rules. Use for demo; not for prod.",
    });
    assert.equal(fs.existsSync(path.join(res.skillDir, "SKILL.md")), true);
    assert.equal(fs.existsSync(path.join(res.skillDir, "README.md")), true);
    assert.equal(fs.existsSync(res.evalFile), true);
    assert.throws(() =>
      scaffoldSkill({ repoRoot: tmpRepo, category: "security", name: "demo-sec" })
    );
  } finally {
    fs.rmSync(tmpRepo, { recursive: true, force: true });
  }
});

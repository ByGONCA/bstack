import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runInstall } from "../install/install.mjs";

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function createFixtureRepo() {
  const root = makeTempDir("bstack-repo-");
  fs.mkdirSync(path.join(root, "config"), { recursive: true });
  fs.mkdirSync(path.join(root, "adapters", "cursor"), { recursive: true });
  fs.mkdirSync(path.join(root, "skills", "engineering", "demo-skill"), { recursive: true });
  fs.mkdirSync(path.join(root, "skills", "security", "sec-check"), { recursive: true });

  fs.writeFileSync(
    path.join(root, "config", "bstack.yml"),
    `name: Bstack\nversion: "0.1.0"\ncanonical_skills_dir: skills\nstate_file_name: .bstack-manifest.json\n`
  );
  fs.writeFileSync(
    path.join(root, "config", "categories.yml"),
    `categories:\n  - id: engineering\n    name: Engineering\n    path: skills/engineering\n  - id: security\n    name: Security\n    path: skills/security\n`
  );
  fs.writeFileSync(
    path.join(root, "config", "platforms.yml"),
    `platforms:\n  - id: cursor\n    name: Cursor\n    adapter_manifest: adapters/cursor/adapter.json\n    user_skills_path: ~/.cursor/skills\n    project_skills_path: .cursor/skills\n`
  );
  fs.writeFileSync(
    path.join(root, "adapters", "cursor", "adapter.json"),
    JSON.stringify({
      id: "cursor",
      name: "Cursor",
      experimentalFrontmatterFields: ["allowed-tools"],
      protectedEntries: [".system"],
    })
  );
  fs.writeFileSync(
    path.join(root, "skills", "engineering", "demo-skill", "SKILL.md"),
    `---\nname: demo-skill\ndescription: Demo engineering skill for automated tests.\n---\n\n# Demo v1\n`
  );
  fs.writeFileSync(
    path.join(root, "skills", "security", "sec-check", "SKILL.md"),
    `---\nname: sec-check\ndescription: Demo security check skill.\nallowed-tools: Bash\n---\n\n# Sec Check\n`
  );

  return root;
}

test("dry-run install reports planned actions without writing files", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-");
  try {
    const report = runInstall({ repoRoot: repo, platform: "cursor", dest, dryRun: true });
    assert.equal(report.platforms[0].installed.length, 2);
    assert.equal(fs.existsSync(path.join(dest, "demo-skill")), false);
    assert.equal(fs.existsSync(path.join(dest, ".bstack-manifest.json")), false);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("copy install installs selected category, flags experimental feature, and leaves unrelated files intact", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-");
  const userFile = path.join(dest, "my-custom-skill", "SKILL.md");
  fs.mkdirSync(path.dirname(userFile), { recursive: true });
  fs.writeFileSync(userFile, "# Keep me\n");

  try {
    const report = runInstall({ repoRoot: repo, platform: "cursor", dest, category: "security" });
    assert.deepEqual(report.platforms[0].installed, ["sec-check"]);
    assert.equal(report.platforms[0].unsupported.length, 1);
    assert.equal(report.platforms[0].unsupported[0].feature, "allowed-tools");
    assert.equal(fs.existsSync(path.join(dest, "sec-check", "SKILL.md")), true);
    assert.equal(fs.existsSync(path.join(dest, "demo-skill")), false);
    assert.equal(fs.readFileSync(userFile, "utf8"), "# Keep me\n");
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("sync updates unmodified installed files and refuses to overwrite locally edited files", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-");
  try {
    // Initial install
    const initial = runInstall({ repoRoot: repo, platform: "cursor", dest });
    assert.deepEqual(initial.platforms[0].installed.sort(), ["demo-skill", "sec-check"]);

    // Second run is idempotent
    const second = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.deepEqual(second.platforms[0].unchanged.sort(), ["demo-skill", "sec-check"]);

    // Update canonical demo-skill (destination untouched -> should update)
    const demoSrc = path.join(repo, "skills", "engineering", "demo-skill", "SKILL.md");
    fs.writeFileSync(demoSrc, `---\nname: demo-skill\ndescription: Demo engineering skill v2.\n---\n\n# Demo v2\n`);

    // Update canonical sec-check AND simulate local user edit at destination -> should conflict and skip
    const secSrc = path.join(repo, "skills", "security", "sec-check", "SKILL.md");
    fs.writeFileSync(secSrc, `---\nname: sec-check\ndescription: Demo security check v2.\n---\n\n# Sec v2\n`);
    const secDest = path.join(dest, "sec-check", "SKILL.md");
    fs.writeFileSync(secDest, "# Local user modification\n");

    const synced = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.deepEqual(synced.platforms[0].updated, ["demo-skill"]);
    assert.equal(synced.platforms[0].skippedConflict.length, 1);
    assert.equal(synced.platforms[0].skippedConflict[0].skill, "sec-check");
    assert.match(fs.readFileSync(path.join(dest, "demo-skill", "SKILL.md"), "utf8"), /Demo v2/);
    assert.equal(fs.readFileSync(secDest, "utf8"), "# Local user modification\n");
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("sync removes unmodified orphaned files and preserves locally modified ones", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-");
  try {
    const refDir = path.join(repo, "skills", "engineering", "demo-skill", "references");
    fs.mkdirSync(refDir, { recursive: true });
    fs.writeFileSync(path.join(refDir, "old.md"), "# Old ref\n");
    fs.writeFileSync(path.join(refDir, "edited.md"), "# Original\n");

    runInstall({ repoRoot: repo, platform: "cursor", dest });
    fs.writeFileSync(path.join(dest, "demo-skill", "references", "edited.md"), "# Local edit\n");

    // Delete both from canonical source
    fs.unlinkSync(path.join(refDir, "old.md"));
    fs.unlinkSync(path.join(refDir, "edited.md"));

    const synced = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.equal(fs.existsSync(path.join(dest, "demo-skill", "references", "old.md")), false);
    assert.equal(fs.readFileSync(path.join(dest, "demo-skill", "references", "edited.md"), "utf8"), "# Local edit\n");
    assert.equal(synced.platforms[0].skippedConflict.some((c) => c.file.includes("edited.md")), true);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("explicit-only injects disable-model-invocation only in installed copies for supporting adapters", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-");
  try {
    const adapterPath = path.join(repo, "adapters", "cursor", "adapter.json");
    const adapter = JSON.parse(fs.readFileSync(adapterPath, "utf8"));
    adapter.proprietaryOptionalFields = ["disable-model-invocation"];
    fs.writeFileSync(adapterPath, JSON.stringify(adapter));

    fs.mkdirSync(path.join(repo, "skills", "engineering", "bstack-mode"), { recursive: true });
    fs.writeFileSync(
      path.join(repo, "skills", "engineering", "bstack-mode", "SKILL.md"),
      "---\nname: bstack-mode\ndescription: Router skill.\n---\n# Router\n"
    );

    runInstall({ repoRoot: repo, platform: "cursor", dest, explicitOnly: true });

    const installedDemo = fs.readFileSync(path.join(dest, "demo-skill", "SKILL.md"), "utf8");
    const canonicalDemo = fs.readFileSync(path.join(repo, "skills", "engineering", "demo-skill", "SKILL.md"), "utf8");
    const installedRouter = fs.readFileSync(path.join(dest, "bstack-mode", "SKILL.md"), "utf8");

    assert.match(installedDemo, /^disable-model-invocation: true$/m);
    assert.doesNotMatch(canonicalDemo, /disable-model-invocation/);
    assert.doesNotMatch(installedRouter, /disable-model-invocation/);

    // Plain sync preserves explicitOnly flag recorded in manifest
    const synced = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.deepEqual(synced.platforms[0].updated, []);
    assert.match(fs.readFileSync(path.join(dest, "demo-skill", "SKILL.md"), "utf8"), /^disable-model-invocation: true$/m);

    // Custom explicit_only_allowlist in config/bstack.yml keeps listed skills auto-invocable
    fs.appendFileSync(
      path.join(repo, "config", "bstack.yml"),
      "explicit_only_allowlist:\n  - bstack-mode\n  - demo-skill\n"
    );
    const destCustom = makeTempDir("bstack-dest-custom-");
    try {
      runInstall({ repoRoot: repo, platform: "cursor", dest: destCustom, explicitOnly: true });
      assert.doesNotMatch(fs.readFileSync(path.join(destCustom, "demo-skill", "SKILL.md"), "utf8"), /disable-model-invocation/);
      assert.match(fs.readFileSync(path.join(destCustom, "sec-check", "SKILL.md"), "utf8"), /^disable-model-invocation: true$/m);
    } finally {
      fs.rmSync(destCustom, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("sync removes orphaned skill directory including empty subdirs and does not delete moved skills on --category sync", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-");
  try {
    const refDir = path.join(repo, "skills", "engineering", "demo-skill", "references");
    fs.mkdirSync(refDir, { recursive: true });
    fs.writeFileSync(path.join(refDir, "guide.md"), "# Guide\n");

    runInstall({ repoRoot: repo, platform: "cursor", dest });
    assert.equal(fs.existsSync(path.join(dest, "demo-skill", "references", "guide.md")), true);

    // Move sec-check from security -> engineering and sync only --category security: sec-check must NOT be deleted
    fs.renameSync(
      path.join(repo, "skills", "security", "sec-check"),
      path.join(repo, "skills", "engineering", "sec-check")
    );
    const catSync = runInstall({ repoRoot: repo, platform: "cursor", dest, category: "security", syncOnly: true });
    assert.equal(fs.existsSync(path.join(dest, "sec-check", "SKILL.md")), true);
    assert.equal(catSync.platforms[0].updated.length, 0);

    // Delete demo-skill completely from canonical repo -> sync should remove demo-skill dir including empty references/
    fs.rmSync(path.join(repo, "skills", "engineering", "demo-skill"), { recursive: true, force: true });
    const fullSync = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.equal(fullSync.platforms[0].updated.includes("demo-skill (removed)"), true);
    assert.equal(fs.existsSync(path.join(dest, "demo-skill")), false);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("sync preserves symlink mode from manifest, reports new skills, and supports --add-new", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-sym-");
  try {
    const first = runInstall({ repoRoot: repo, platform: "cursor", dest, mode: "symlink", modeExplicit: true });
    assert.equal(first.platforms[0].installed.length, 2);
    assert.equal(first.platforms[0].errors.length, 0);

    // Sync with default options (mode: "copy", modeExplicit: false) must preserve symlink mode with 0 conflicts
    const synced = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.equal(synced.platforms[0].mode, "symlink");
    assert.equal(synced.platforms[0].skippedConflict.length, 0);
    assert.equal(synced.platforms[0].unchanged.length, 2);

    // Add a new canonical skill; default sync reports it in notes, --add-new installs it
    const extraDir = path.join(repo, "skills", "engineering", "extra-skill");
    fs.mkdirSync(extraDir, { recursive: true });
    fs.writeFileSync(
      path.join(extraDir, "SKILL.md"),
      "---\nname: extra-skill\ndescription: Extra skill for add-new test.\n---\n# Extra\n",
      "utf8"
    );
    const syncNote = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true });
    assert.equal(syncNote.platforms[0].notes.some((n) => n.includes("extra-skill") && n.includes("--add-new")), true);
    assert.equal(fs.existsSync(path.join(dest, "extra-skill")), false);

    const syncAdd = runInstall({ repoRoot: repo, platform: "cursor", dest, syncOnly: true, addNew: true });
    assert.equal(syncAdd.platforms[0].installed.includes("extra-skill"), true);
    assert.equal(fs.existsSync(path.join(dest, "extra-skill")), true);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

test("reinstall preserves explicitOnly from manifest unless --no-explicit-only is passed", () => {
  const repo = createFixtureRepo();
  const dest = makeTempDir("bstack-dest-exp-");
  fs.writeFileSync(
    path.join(repo, "adapters", "cursor", "adapter.json"),
    JSON.stringify({
      id: "cursor",
      name: "Cursor",
      experimentalFrontmatterFields: ["allowed-tools"],
      proprietaryOptionalFields: ["disable-model-invocation"],
      protectedEntries: [".system"],
    })
  );
  try {
    runInstall({ repoRoot: repo, platform: "cursor", dest, explicitOnly: true });
    const skillPath = path.join(dest, "demo-skill", "SKILL.md");
    assert.equal(fs.readFileSync(skillPath, "utf8").includes("disable-model-invocation: true"), true);

    // Reinstall without --explicit-only should preserve it and note how to disable
    const reinstall = runInstall({ repoRoot: repo, platform: "cursor", dest });
    assert.equal(fs.readFileSync(skillPath, "utf8").includes("disable-model-invocation: true"), true);
    assert.equal(reinstall.platforms[0].notes.some((n) => n.includes("--no-explicit-only")), true);

    // Explicit opt-out removes disable-model-invocation
    const optOut = runInstall({ repoRoot: repo, platform: "cursor", dest, noExplicitOnly: true });
    assert.equal(optOut.platforms[0].updated.includes("demo-skill"), true);
    assert.equal(fs.readFileSync(skillPath, "utf8").includes("disable-model-invocation: true"), false);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(dest, { recursive: true, force: true });
  }
});

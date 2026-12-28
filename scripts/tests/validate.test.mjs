import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runValidation, analyzeSkillOverlaps, analyzeDependencyGraph } from "../validate/validate.mjs";
import { renderRegistry } from "../sync/gen-registry.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

test("real Bstack repository passes full validation with zero errors", () => {
  const result = runValidation(DEFAULT_REPO_ROOT);
  assert.equal(result.ok, true, `Expected pass, got errors: ${result.errors.join("; ")}`);
  assert.equal(result.stats.categories, 6);
  assert.equal(result.stats.platforms, 4);
  assert.equal(result.stats.nativeSkills, 40);
  assert.equal(result.stats.brokenObsidianLinks, 0);
});

test("validator catches duplicate skill names and broken Obsidian wikilinks", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-val-"));
  try {
    fs.cpSync(DEFAULT_REPO_ROOT, tmp, {
      recursive: true,
      filter: (src) => path.basename(src) !== ".git",
    });

    // Add duplicate skill name across two categories
    const s1 = path.join(tmp, "skills", "engineering", "dup-skill");
    const s2 = path.join(tmp, "skills", "security", "dup-skill");
    fs.mkdirSync(s1, { recursive: true });
    fs.mkdirSync(s2, { recursive: true });
    fs.writeFileSync(path.join(s1, "SKILL.md"), `---\nname: dup-skill\ndescription: First.\n---\n# One\n`);
    fs.writeFileSync(path.join(s2, "SKILL.md"), `---\nname: dup-skill\ndescription: Second.\n---\n# Two\n`);

    // Add broken wikilink and path-qualified broken wikilink inside brain/
    fs.appendFileSync(path.join(tmp, "brain", "Home.md"), "\n[[Nonexistent Target Note]]\n[[WrongFolder/Home]]\n");

    const result = runValidation(tmp);
    assert.equal(result.ok, false);
    assert.equal(result.errors.some((e) => e.includes('Duplicate skill name "dup-skill"')), true);
    assert.equal(result.errors.some((e) => e.includes("Nonexistent Target Note")), true);
    assert.equal(result.errors.some((e) => e.includes("WrongFolder/Home")), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("validator catches broken local reference links and ignores code-block examples", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-refs-"));
  try {
    fs.cpSync(DEFAULT_REPO_ROOT, tmp, {
      recursive: true,
      filter: (src) => path.basename(src) !== ".git",
    });
    const badSkill = path.join(tmp, "skills", "engineering", "bad-ref-skill");
    fs.mkdirSync(badSkill, { recursive: true });
    fs.writeFileSync(
      path.join(badSkill, "SKILL.md"),
      "---\nname: bad-ref-skill\ndescription: Checks local refs.\n---\nSee references/missing.md\n```\nreferences/ignored-in-code.md\n```\n"
    );
    const result = runValidation(tmp);
    assert.equal(result.ok, false);
    assert.equal(result.errors.some((e) => e.includes("references/missing.md")), true);
    assert.equal(result.errors.some((e) => e.includes("references/ignored-in-code.md")), false);
    assert.equal(result.stats.alwaysLoadedEstTokens > 0, true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("gen-registry renders all native skills instead of 0", () => {
  const md = renderRegistry(DEFAULT_REPO_ROOT);
  assert.match(md, /## Native Skills \(40\)/);
  assert.match(md, /`lint-quality-gates`/);
  assert.match(md, /`agent-cli-harness`/);
  assert.match(md, /`a11y-audit`/);
  assert.match(md, /`api-contract-architect`/);
  assert.match(md, /`deps-and-permissions-guard`/);
  assert.match(md, /`skill-doctor`/);
  assert.match(md, /`test-guard`/);
  assert.match(md, /`bstack-mode`/);
  assert.match(md, /`codebase-research`/);
  assert.match(md, /`deep-research`/);
  assert.match(md, /`idea-forge`/);
  assert.match(md, /`obsidian-setup`/);
  assert.match(md, /`security-audit`/);
  assert.match(md, /`spec-architect`/);
});

test("validator catches platforms.yml vs adapter.json path mismatch", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-plat-"));
  try {
    fs.cpSync(DEFAULT_REPO_ROOT, tmp, {
      recursive: true,
      filter: (src) => path.basename(src) !== ".git",
    });
    const adapterPath = path.join(tmp, "adapters", "cursor", "adapter.json");
    const adapter = JSON.parse(fs.readFileSync(adapterPath, "utf8"));
    adapter.userSkillsPath = "~/.cursor/wrong-path";
    fs.writeFileSync(adapterPath, JSON.stringify(adapter, null, 2));

    const result = runValidation(tmp);
    assert.equal(result.ok, false);
    assert.equal(result.errors.some((e) => e.includes("userSkillsPath") && e.includes("disagrees")), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("validator reports explicitOnly token estimate and rejects unknown explicit_only_allowlist entries", () => {
  const real = runValidation(DEFAULT_REPO_ROOT);
  assert.equal(real.ok, true);
  assert.equal(real.stats.explicitOnlyAllowlistCount, 9);
  assert.equal(real.stats.explicitOnlyEstTokens > 0 && real.stats.explicitOnlyEstTokens < real.stats.alwaysLoadedEstTokens, true);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bstack-allow-"));
  try {
    fs.cpSync(DEFAULT_REPO_ROOT, tmp, {
      recursive: true,
      filter: (src) => path.basename(src) !== ".git",
    });
    fs.appendFileSync(path.join(tmp, "config", "bstack.yml"), "  - nonexistent-skill\n");
    const result = runValidation(tmp);
    assert.equal(result.ok, false);
    assert.equal(result.errors.some((e) => e.includes('explicit_only_allowlist references unknown skill "nonexistent-skill"')), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("overlap detector flags high positive-trigger overlap and ignores negative boundaries", () => {
  const positiveOverlap = analyzeSkillOverlaps([
    {
      id: "engineering/a",
      name: "a",
      category: "engineering",
      description: "Audit postgres schema migrations rollback safety locks indexes.",
      raw: "",
    },
    {
      id: "engineering/b",
      name: "b",
      category: "engineering",
      description: "Audit postgres schema migrations rollback safety locks constraints.",
      raw: "",
    },
  ]);
  assert.equal(positiveOverlap.length, 1);
  assert.equal(positiveOverlap[0].jaccard >= 0.3, true);

  const negativeOnly = analyzeSkillOverlaps([
    {
      id: "engineering/a",
      name: "a",
      category: "engineering",
      description: "Verify live HTTP endpoints and payloads; not for postgres schema migrations rollback locks.",
      raw: "",
    },
    {
      id: "engineering/b",
      name: "b",
      category: "engineering",
      description: "Review postgres schema migrations rollback locks.",
      raw: "",
    },
  ]);
  assert.equal(negativeOnly.length, 0);
});

test("dependency graph catches broken cross-skill refs and directed cycles", () => {
  const graph = analyzeDependencyGraph([
    { id: "orchestration/alpha", name: "alpha", category: "orchestration", description: "", raw: "Calls skills/orchestration/beta and skills/engineering/missing-one." },
    { id: "orchestration/beta", name: "beta", category: "orchestration", description: "", raw: "Loops back to skills/orchestration/alpha." },
  ]);
  assert.equal(graph.brokenCrossRefs.length, 1);
  assert.equal(graph.brokenCrossRefs[0].target, "engineering/missing-one");
  assert.equal(graph.cycles.length, 1);
});

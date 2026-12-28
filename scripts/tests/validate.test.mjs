import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runValidation } from "../validate/validate.mjs";
import { renderRegistry } from "../sync/gen-registry.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

test("real Bstack repository passes full validation with zero errors", () => {
  const result = runValidation(DEFAULT_REPO_ROOT);
  assert.equal(result.ok, true, `Expected pass, got errors: ${result.errors.join("; ")}`);
  assert.equal(result.stats.categories, 6);
  assert.equal(result.stats.platforms, 4);
  assert.equal(result.stats.nativeSkills, 22);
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
  assert.match(md, /## Native Skills \(22\)/);
  assert.match(md, /`bstack-mode`/);
  assert.match(md, /`ship-guard`/);
});

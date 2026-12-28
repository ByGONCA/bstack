import test from "node:test";
import assert from "node:assert/strict";
import { parseYaml } from "../lib/yaml-lite.mjs";
import { parseFrontmatter, validateSkillFrontmatter } from "../lib/frontmatter.mjs";

test("parses standard Agent Skills frontmatter with quoted strings and string metadata", () => {
  const md = `---
name: sample-skill
description: "Handles \\"quoted\\" descriptions: safely."
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---
# Body
`;
  const parsed = parseFrontmatter(md);
  assert.equal(parsed.error, null);
  assert.equal(parsed.data.name, "sample-skill");
  assert.equal(parsed.data.description, 'Handles "quoted" descriptions: safely.');
  assert.equal(parsed.data.metadata.version, "1.0.0");

  const res = validateSkillFrontmatter(parsed.data, "sample-skill");
  assert.deepEqual(res.errors, []);
  assert.deepEqual(res.warnings, []);
});

test("parses folded (>) and literal (|) multiline descriptions", () => {
  const folded = `---\nname: folded-skill\ndescription: >-\n  First line of description\n  and second line.\n---\n# Body\n`;
  const p1 = parseFrontmatter(folded);
  assert.equal(p1.error, null);
  assert.equal(p1.data.description, "First line of description and second line.");

  const literal = `---\nname: literal-skill\ndescription: |-\n  Line one\n  Line two\n---\n# Body\n`;
  const p2 = parseFrontmatter(literal);
  assert.equal(p2.error, null);
  assert.equal(p2.data.description, "Line one\nLine two");
});

test("rejects duplicate keys, tab indentation, and unterminated quotes", () => {
  assert.throws(() => parseYaml("name: one\nname: two\n"), /Duplicate YAML key/);
  assert.throws(() => parseYaml("metadata:\n\tauthor: Bstack\n"), /Tabs are not allowed/);
  assert.throws(() => parseYaml('description: "unterminated\n'), /Unterminated quoted string/);
});

test("validates missing metadata, non-string metadata values, invalid names, and warns on unsupported fields", () => {
  const missing = validateSkillFrontmatter({ name: "only-name" }, "only-name");
  assert.equal(missing.errors.some((e) => e.includes("description")), true);

  const badName = validateSkillFrontmatter({ name: "Bad_Name-", description: "desc" }, "Bad_Name-");
  assert.equal(badName.errors.length > 0, true);

  const badMeta = validateSkillFrontmatter(
    { name: "ok-skill", description: "desc", metadata: { version: 2 } },
    "ok-skill"
  );
  assert.equal(badMeta.errors.some((e) => e.includes("metadata.version")), true);

  const extra = validateSkillFrontmatter(
    { name: "ok-skill", description: "desc", "custom-flag": true },
    "ok-skill"
  );
  assert.equal(extra.errors.length, 0);
  assert.equal(extra.warnings.some((w) => w.includes("custom-flag")), true);
});

test("regression: handles escaped backslash before comment, block scalars with #/blanks, list block scalars, empty frontmatter, and forbids __proto__", () => {
  const win = parseYaml('win_path: "C:\\\\temp\\\\" # trailing comment\n');
  assert.equal(win.win_path, "C:\\temp\\");

  const block = parseYaml("doc: |\n  # Heading\n\n  Paragraph\n");
  assert.equal(block.doc, "# Heading\n\nParagraph\n");

  const listBlock = parseYaml("- desc: |\n    hello\n  name: test\n");
  assert.equal(listBlock[0].desc, "hello\n");
  assert.equal(listBlock[0].name, "test");

  const emptyFm = parseFrontmatter("---\n---\n# Body\n");
  assert.equal(emptyFm.error, null);
  assert.deepEqual(emptyFm.data, {});

  assert.throws(() => parseYaml("__proto__:\n  polluted: true\n"), /Forbidden YAML key/);
});

test("rejects trailing unconsumed content and unsupported YAML syntax", () => {
  assert.throws(() => parseYaml("name: ok\n- stray-list-item\n"), /Unexpected trailing YAML content/);
  assert.throws(() => parseYaml("allowed-tools: [Read, Bash]\n"), /Unsupported YAML syntax/);
  assert.throws(() => parseYaml("anchor: &a val\n"), /Unsupported YAML syntax/);
  assert.throws(() => parseYaml("description: |+\n  text\n"), /Unsupported YAML block scalar indicator/);
});

test("parses quoted list scalars containing colons as strings, not objects", () => {
  const parsed = parseYaml('items:\n  - "foo: bar"\n  - \'baz: qux\'\n');
  assert.deepEqual(parsed.items, ["foo: bar", "baz: qux"]);
});

test("rejects escaped-end unterminated quotes and trailing tokens after quoted strings, and folds multi-blank lines cleanly", () => {
  assert.throws(() => parseYaml('bad: "hello\\"\n'), /Unterminated quoted string/);
  assert.throws(() => parseYaml('bad: "a" "b"\n'), /Unexpected trailing characters/);
  assert.throws(() => parseYaml("bad: 'a' 'b'\n"), /Unexpected trailing characters/);

  const folded = parseYaml("desc: >-\n  Para one\n\n\n  Para two\n");
  assert.equal(folded.desc, "Para one\n\n\nPara two");
});

#!/usr/bin/env node
// Deterministic zero-dependency Bstack skill scaffolder.
// Usage:
//   node scripts/scaffold/new-skill.mjs --category <id> --name <skill-name> [--description "<text>"] [--repo-root <path>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_REPO_ROOT, loadConfig } from "../lib/config.mjs";

export function scaffoldSkill({ category, name, description, repoRoot = DEFAULT_REPO_ROOT } = {}) {
  const config = loadConfig(repoRoot);
  if (!category || !config.categories.some((c) => c.id === category)) {
    throw new Error(`Invalid or missing --category "${category}". Valid: ${config.categories.map((c) => c.id).join(", ")}`);
  }
  if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 64) {
    throw new Error(`Invalid --name "${name}". Use lowercase letters, digits, and single hyphens (<=64 chars).`);
  }
  const desc = (description || `Concise description of ${name}. Use when <trigger>; not for <adjacent skill>.`).trim();
  if (desc.length > 400) {
    throw new Error(`Description exceeds 400-char Bstack target (${desc.length}).`);
  }

  const skillDir = path.join(repoRoot, "skills", category, name);
  if (fs.existsSync(skillDir)) {
    throw new Error(`Skill directory already exists: ${skillDir}`);
  }

  const title = name
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");

  const skillMd = [
    "---",
    `name: ${name}`,
    `description: ${desc}`,
    "license: MIT",
    "metadata:",
    "  author: Bstack",
    '  version: "1.0.0"',
    "---",
    "",
    `# ${title}`,
    "",
    "## Mission",
    "",
    `Deliver a focused, verifiable outcome for \`${name}\` with minimal context waste.`,
    "",
    "## Scope & Boundaries",
    "",
    `- **In scope (\`${category}\`)**: <primary deliverable>.`,
    "- **Out of scope**: <adjacent skills / exclusions>.",
    "",
    "## Workflow",
    "",
    "1. **Inspect**: Gather direct evidence from the workspace first.",
    "2. **Execute**: Apply the minimal coherent change or review.",
    "3. **Verify**: Check the real artifact and report exact output.",
    "",
    "## Constraints",
    "",
    "- Never claim checks passed without running them.",
    "- Pause before irreversible actions.",
    "",
    "## Completion Criteria",
    "",
    `- Lead with 1 micro-trace line: \`${title}: <PASS|ISSUES|BLOCKED> — <summary>\`.`,
    "- Primary deliverable verified with concrete evidence.",
    "",
  ].join("\n");

  const readmeMd = [
    `# ${title} (\`${name}\`)`,
    "",
    `- **Category**: \`${category}\``,
    `- **Description**: ${desc}`,
    "",
  ].join("\n");

  const evalFile = path.join(repoRoot, "evaluations", "test-cases", `${category}-${name}-suite.md`);
  const evalMd = [
    `# Evaluation Suite: \`${category}/${name}\``,
    "",
    `- **Skill**: \`${name}\``,
    `- **Category**: \`${category}\``,
    "- **Status**: planned",
    "",
    "| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |",
    "|---|---|---|---|---|",
    `| \`${name.slice(0, 2).toUpperCase()}-01\` | Positive | \"<typical user request>\" | <observable pass outcome> | <failure condition> |`,
    `| \`${name.slice(0, 2).toUpperCase()}-02\` | Negative | \"<adjacent out-of-scope request>\" | Does NOT activate \`${name}\` | Wrongly activates |`,
    "",
  ].join("\n");

  fs.mkdirSync(skillDir, { recursive: true });
  fs.writeFileSync(path.join(skillDir, "SKILL.md"), skillMd, "utf8");
  fs.writeFileSync(path.join(skillDir, "README.md"), readmeMd, "utf8");
  fs.mkdirSync(path.dirname(evalFile), { recursive: true });
  fs.writeFileSync(evalFile, evalMd, "utf8");

  return { skillDir, evalFile };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opts = { category: null, name: null, description: null, repoRoot: DEFAULT_REPO_ROOT };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--category") opts.category = args[++i];
    else if (a === "--name") opts.name = args[++i];
    else if (a === "--description") opts.description = args[++i];
    else if (a === "--repo-root") opts.repoRoot = path.resolve(args[++i]);
    else if (a === "--help" || a === "-h") {
      console.log('Usage: node scripts/scaffold/new-skill.mjs --category <id> --name <skill-name> [--description "<text>"] [--repo-root <path>]');
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${a}`);
      process.exit(1);
    }
  }
  try {
    const res = scaffoldSkill(opts);
    console.log(`Created skill: ${res.skillDir}`);
    console.log(`Created eval suite: ${res.evalFile}`);
    console.log("Next: edit SKILL.md, then run node scripts/sync/gen-registry.mjs && node scripts/validate/validate.mjs");
  } catch (err) {
    console.error(`Scaffold error: ${err.message}`);
    process.exit(1);
  }
}

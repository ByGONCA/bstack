#!/usr/bin/env node
// Deterministic zero-dependency generator for brain/03 - Skill System/Skill Registry.md.
// Usage:
//   node scripts/sync/gen-registry.mjs           # Write updated Skill Registry.md
//   node scripts/sync/gen-registry.mjs --check   # Exit 1 if Skill Registry.md is out of sync

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_REPO_ROOT, discoverSkills, loadConfig } from "../lib/config.mjs";

const REGISTRY_REL = path.join("brain", "03 - Skill System", "Skill Registry.md");

function escapeCell(text) {
  return String(text || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

export function renderRegistry(repoRoot = DEFAULT_REPO_ROOT) {
  const config = loadConfig(repoRoot);
  const categories = Array.isArray(config.categories) ? config.categories : [];
  const skills = discoverSkills(repoRoot, categories);
  const sorted = [...skills]
    .filter((s) => s.hasSkillMd && !s.frontmatter?.error && s.frontmatter?.data?.name)
    .sort((a, b) => {
      const catCmp = a.category.localeCompare(b.category);
      return catCmp !== 0 ? catCmp : a.name.localeCompare(b.name);
    });

  const rows = sorted.map((s) => {
    const data = s.frontmatter.data;
    const version = data.metadata?.version || "0.0.0";
    const desc = escapeCell(data.description);
    const canonical = `\`skills/${s.category}/${s.dirName}/\``;
    const suiteFile = `evaluations/test-cases/${s.category}-${s.dirName}-suite.md`;
    const evalCell = fs.existsSync(path.join(repoRoot, suiteFile))
      ? `\`${suiteFile}\``
      : `\`evaluations/test-cases/\` *(see directory)*`;
    return `| \`${data.name}\` | \`${s.category}\` | active | \`${version}\` | ${desc} | ${canonical} | ${evalCell} |`;
  });

  return [
    "---",
    "title: Skill Registry",
    "type: registry",
    "status: active",
    "generated: scripts/sync/gen-registry.mjs",
    "---",
    "",
    "# Skill Registry",
    "",
    "> Generated from canonical `skills/**/SKILL.md` frontmatter via `node scripts/sync/gen-registry.mjs`.",
    "> Do not edit the table manually; run the generator after adding or updating a skill.",
    "",
    "Central index of native Bstack skills. External skills (such as Poteto/pstack) are tracked separately in [[External Integrations]] and `integrations/external-skills.yml`.",
    "",
    `## Native Skills (${sorted.length})`,
    "",
    "| Skill Name | Category | Status | Version | Description | Canonical Path | Eval Case |",
    "|---|---|---|---|---|---|---|",
    ...rows,
    "",
    "## How to Register a New Skill",
    "",
    "1. Validate the skill with `node scripts/validate/validate.mjs`.",
    "2. Run `node scripts/sync/gen-registry.mjs` to regenerate this table.",
    "3. Add a brief link on the matching page under `brain/04 - Categories/`.",
    "",
    "Related: [[Categories Index]] · [[Skill Authoring Guide]] · [[External Integrations]]",
    "",
  ].join("\n");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let repoRoot = DEFAULT_REPO_ROOT;
  let checkOnly = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--check") checkOnly = true;
    else if (args[i] === "--repo-root") {
      if (i + 1 >= args.length) {
        console.error("Missing value for --repo-root");
        process.exit(1);
      }
      repoRoot = path.resolve(args[++i]);
    } else {
      console.error(`Unknown argument: ${args[i]}`);
      process.exit(1);
    }
  }

  const target = path.join(repoRoot, REGISTRY_REL);
  const generated = renderRegistry(repoRoot);
  const normalize = (s) => s.replace(/\r\n/g, "\n");

  if (checkOnly) {
    const existing = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
    if (normalize(existing) !== normalize(generated)) {
      console.error(`Skill Registry is out of sync: ${REGISTRY_REL}. Run: node scripts/sync/gen-registry.mjs`);
      process.exit(1);
    }
    console.log("Skill Registry check: PASS (in sync with canonical SKILL.md files)");
    process.exit(0);
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, generated, "utf8");
  console.log(`Generated ${REGISTRY_REL}`);
}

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
const CATEGORIES_INDEX_REL = path.join("brain", "04 - Categories", "Categories Index.md");

function escapeCell(text) {
  return String(text || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function resolveEvalCell(repoRoot, category, dirName) {
  const suiteFile = `evaluations/test-cases/${category}-${dirName}-suite.md`;
  if (fs.existsSync(path.join(repoRoot, suiteFile))) {
    return `\`${suiteFile}\``;
  }
  const casesDir = path.join(repoRoot, "evaluations", "test-cases");
  if (fs.existsSync(casesDir)) {
    const prefix = `${category}-${dirName}-`;
    const matches = fs
      .readdirSync(casesDir)
      .filter((f) => f.startsWith(prefix) && f.endsWith(".md"))
      .sort();
    if (matches.length === 1) {
      return `\`evaluations/test-cases/${matches[0]}\``;
    }
    if (matches.length > 1) {
      return `\`evaluations/test-cases/${prefix}*.md\` (${matches.length} cases)`;
    }
  }
  return `\`evaluations/test-cases/\` *(planned)*`;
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
    const evalCell = resolveEvalCell(repoRoot, s.category, s.dirName);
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

export function renderCategoriesIndex(repoRoot = DEFAULT_REPO_ROOT) {
  const config = loadConfig(repoRoot);
  const categories = Array.isArray(config.categories) ? config.categories : [];
  const skills = discoverSkills(repoRoot, categories).filter(
    (s) => s.hasSkillMd && !s.frontmatter?.error && s.frontmatter?.data?.name
  );
  const countByCat = new Map();
  for (const s of skills) {
    countByCat.set(s.category, (countByCat.get(s.category) || 0) + 1);
  }

  const rows = [...categories]
    .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
    .map((c) => {
      const count = countByCat.get(c.id) || 0;
      const status = count > 0 ? "active" : "active-empty";
      return `| ${c.priority ?? "-"} | ${c.name} | [[${c.name}]] | \`${c.path}/\` | ${status} | ${count} |`;
    });

  return [
    "---",
    "title: Categories Index",
    "type: categories",
    "status: active",
    "generated: scripts/sync/gen-registry.mjs",
    "---",
    "",
    "# Skill Categories",
    "",
    "> Generated from `config/categories.yml` and canonical `skills/**/SKILL.md` via `node scripts/sync/gen-registry.mjs`.",
    "",
    `Bstack defines **${categories.length} official categories** in \`config/categories.yml\` (${skills.length} native skills total). Each category owns a distinct domain to prevent duplication and conflicting triggers.`,
    "",
    "| Priority | Category | Page | Directory | Status | Native Skills |",
    "|---|---|---|---|---|---|",
    ...rows,
    "",
    "Related: [[Skill Registry]] · [[Discovery and Dependencies]] · [[Adding Categories and Adapters]]",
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

  const targets = [
    { rel: REGISTRY_REL, content: renderRegistry(repoRoot) },
    { rel: CATEGORIES_INDEX_REL, content: renderCategoriesIndex(repoRoot) },
  ];
  const normalize = (s) => s.replace(/\r\n/g, "\n");

  if (checkOnly) {
    const outOfSync = [];
    for (const item of targets) {
      const full = path.join(repoRoot, item.rel);
      const existing = fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
      if (normalize(existing) !== normalize(item.content)) {
        outOfSync.push(item.rel);
      }
    }
    if (outOfSync.length > 0) {
      console.error(`Generated brain indexes are out of sync: ${outOfSync.join(", ")}. Run: node scripts/sync/gen-registry.mjs`);
      process.exit(1);
    }
    console.log("Skill Registry & Categories Index check: PASS (in sync with canonical SKILL.md files)");
    process.exit(0);
  }

  for (const item of targets) {
    const full = path.join(repoRoot, item.rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, item.content, "utf8");
    console.log(`Generated ${item.rel}`);
  }
}

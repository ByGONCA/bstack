import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseYaml } from "./yaml-lite.mjs";
import { exists, isDirectory, readJson } from "./fs-utils.mjs";
import { parseFrontmatter } from "./frontmatter.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, "..", "..");

export function loadConfig(repoRoot = DEFAULT_REPO_ROOT) {
  const bstackPath = path.join(repoRoot, "config", "bstack.yml");
  const legacyPath = path.join(repoRoot, "config", "bapstack.yml");
  const mainConfigPath = exists(bstackPath) ? bstackPath : legacyPath;
  const bstack = parseYaml(fs.readFileSync(mainConfigPath, "utf8"));
  const categoriesData = parseYaml(fs.readFileSync(path.join(repoRoot, "config", "categories.yml"), "utf8"));
  const platformsData = parseYaml(fs.readFileSync(path.join(repoRoot, "config", "platforms.yml"), "utf8"));

  const platforms = (platformsData.platforms || []).map((p) => {
    const manifestPath = path.join(repoRoot, p.adapter_manifest);
    const adapter = exists(manifestPath) ? readJson(manifestPath) : null;
    return { ...p, adapter, manifestPath };
  });

  return {
    repoRoot,
    bstack,
    categories: categoriesData.categories || [],
    platforms,
  };
}

export function discoverSkills(repoRoot, categories) {
  const skills = [];
  for (const category of categories) {
    const catDir = path.join(repoRoot, category.path);
    if (!isDirectory(catDir)) continue;
    const entries = fs.readdirSync(catDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const skillDir = path.join(catDir, entry.name);
      const skillMdPath = path.join(skillDir, "SKILL.md");
      const hasSkillMd = exists(skillMdPath);
      const parsed = hasSkillMd ? parseFrontmatter(fs.readFileSync(skillMdPath, "utf8")) : null;
      skills.push({
        category: category.id,
        dirName: entry.name,
        skillDir,
        skillMdPath,
        hasSkillMd,
        frontmatter: parsed,
        name: typeof parsed?.data?.name === "string" && parsed.data.name.trim() ? parsed.data.name : entry.name,
      });
    }
  }
  return skills.sort((a, b) => String(a.name).localeCompare(String(b.name)));
}

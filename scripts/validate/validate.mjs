import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseYaml } from "../lib/yaml-lite.mjs";
import { exists, isDirectory, listFilesRecursive, readJson } from "../lib/fs-utils.mjs";
import { parseFrontmatter, validateSkillFrontmatter } from "../lib/frontmatter.mjs";
import { DEFAULT_REPO_ROOT, discoverSkills } from "../lib/config.mjs";

const REQUIRED_PATHS = [
  "README.md",
  "AGENTS.md",
  "CHANGELOG.md",
  "LICENSE",
  ".gitignore",
  "core/PRINCIPLES.md",
  "core/ROUTING.md",
  "core/QUALITY-STANDARDS.md",
  "core/ARCHITECTURE.md",
  "config/bstack.yml",
  "config/categories.yml",
  "config/platforms.yml",
  "integrations/external-skills.yml",
  "templates/SKILL-TEMPLATE.md",
  "templates/SKILL-README-TEMPLATE.md",
  "templates/EVALUATION-TEMPLATE.md",
  "docs/ARCHITECTURE.md",
  "docs/CONTRIBUTING.md",
  "docs/INSTALLATION.md",
  "docs/COMPATIBILITY.md",
  "docs/SKILL-AUTHORING.md",
  "brain/Home.md",
  "brain/README.md",
  "evaluations/datasets",
  "evaluations/test-cases",
  "evaluations/baselines",
  "evaluations/results",
];

function stripCodeBlocksAndInlineCode(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\r\n]*`/g, "");
}

function collectObsidianNotes(brainDir) {
  const files = listFilesRecursive(brainDir).filter((f) => f.endsWith(".md"));
  const byBasename = new Map();
  const byRelNoExt = new Map();
  for (const rel of files) {
    const noExt = rel.slice(0, -3);
    const base = path.posix.basename(noExt);
    byRelNoExt.set(noExt.toLowerCase(), rel);
    if (!byBasename.has(base.toLowerCase())) {
      byBasename.set(base.toLowerCase(), []);
    }
    byBasename.get(base.toLowerCase()).push(rel);
  }
  return { files, byBasename, byRelNoExt };
}

const OVERLAP_STOP_WORDS = new Set([
  "when", "with", "that", "this", "from", "into", "your", "used", "uses",
  "only", "also", "before", "after", "about", "over", "more", "than", "have",
  "will", "each", "most", "some", "such", "they", "them", "their", "what",
  "which", "where", "while", "without", "through", "between", "against",
  "across", "should", "could", "would", "using", "need", "needs", "make",
  "makes", "like", "just", "does", "skill", "skills", "task", "tasks",
  "file", "files", "code", "work", "workflow", "check", "checks",
]);

export function extractPositiveTriggerTokens(description) {
  const positive = String(description || "")
    .replace(/\b(?:not\s+for|don'?t\s+use|do\s+not\s+use|never\s+for|skip\s+(?:on|for)|instead\s+of|rather\s+than)\b[^.;]*/gi, " ")
    .replace(/;\s*not\b[^.]*/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\-\s]/g, " ");
  return new Set(
    positive
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !OVERLAP_STOP_WORDS.has(w))
  );
}

export function analyzeSkillOverlaps(skillRecords, { jaccardWarn = 0.30, minShared = 4 } = {}) {
  const tokenized = skillRecords.map((s) => ({
    ...s,
    tokens: extractPositiveTriggerTokens(s.description),
  }));
  const overlaps = [];
  for (let i = 0; i < tokenized.length; i++) {
    for (let j = i + 1; j < tokenized.length; j++) {
      const a = tokenized[i];
      const b = tokenized[j];
      const shared = [...a.tokens].filter((t) => b.tokens.has(t)).sort();
      const unionSize = new Set([...a.tokens, ...b.tokens]).size;
      const jaccard = unionSize > 0 ? shared.length / unionSize : 0;
      if (shared.length >= minShared && jaccard >= jaccardWarn) {
        overlaps.push({
          a: a.id,
          b: b.id,
          jaccard: Number(jaccard.toFixed(3)),
          shared,
        });
      }
    }
  }
  overlaps.sort((x, y) => y.jaccard - x.jaccard);
  return overlaps;
}

export function analyzeDependencyGraph(skillRecords) {
  const byId = new Map(skillRecords.map((s) => [s.id, s]));
  const byName = new Map(skillRecords.map((s) => [s.name, s]));
  const edges = new Map();
  const related = new Map();
  const brokenCrossRefs = [];
  const crossRefRe = /skills\/([a-z0-9-]+)\/([a-z0-9-]+)/g;
  const backtickNameRe = /`\/?([a-z0-9][a-z0-9-]+)`/g;

  for (const s of skillRecords) {
    const scannable = s.raw.replace(/```[\s\S]*?```/g, "");
    const strictTargets = new Set();
    const relTargets = new Set();
    let m;
    crossRefRe.lastIndex = 0;
    while ((m = crossRefRe.exec(scannable)) !== null) {
      const targetId = `${m[1]}/${m[2]}`;
      if (m[1] === "category" || m[2] === "skill-name") continue;
      if (targetId === s.id) continue;
      if (!byId.has(targetId)) {
        brokenCrossRefs.push({ from: s.id, target: targetId });
      } else if (s.name !== "bstack-mode") {
        strictTargets.add(targetId);
        relTargets.add(targetId);
      }
    }
    if (s.name !== "bstack-mode") {
      backtickNameRe.lastIndex = 0;
      while ((m = backtickNameRe.exec(scannable)) !== null) {
        const target = byName.get(m[1]);
        if (target && target.id !== s.id && target.name !== "bstack-mode") {
          relTargets.add(target.id);
        }
      }
    }
    edges.set(s.id, [...strictTargets].sort());
    related.set(s.id, [...relTargets].sort());
  }

  // Detect directed cycles on strict explicit path dependencies (3-color DFS)
  const color = new Map(); // 0=unvisited, 1=visiting, 2=done
  const cycles = [];
  const stack = [];
  function dfs(node) {
    color.set(node, 1);
    stack.push(node);
    for (const next of edges.get(node) || []) {
      const c = color.get(next) || 0;
      if (c === 1) {
        const idx = stack.indexOf(next);
        cycles.push([...stack.slice(idx), next]);
      } else if (c === 0) {
        dfs(next);
      }
    }
    stack.pop();
    color.set(node, 2);
  }
  for (const id of edges.keys()) {
    if ((color.get(id) || 0) === 0) dfs(id);
  }

  let edgeCount = 0;
  for (const list of related.values()) edgeCount += list.length;
  return {
    nodes: skillRecords.length,
    edgeCount,
    edges: Object.fromEntries(related),
    strictEdges: Object.fromEntries(edges),
    brokenCrossRefs,
    cycles,
    byNameCount: byName.size,
  };
}

export function runValidation(repoRoot = DEFAULT_REPO_ROOT) {
  const errors = [];
  const warnings = [];
  const checks = [];

  // 1. Required repository paths
  for (const rel of REQUIRED_PATHS) {
    if (!exists(path.join(repoRoot, rel))) {
      errors.push(`Missing required path: ${rel}`);
    }
  }
  checks.push("repository-structure");

  // 2. Parse YAML configs
  let bstack = null;
  let categories = [];
  let platforms = [];

  try {
    bstack = parseYaml(fs.readFileSync(path.join(repoRoot, "config", "bstack.yml"), "utf8"));
    if (!bstack.name || !bstack.version || !bstack.canonical_skills_dir) {
      errors.push("config/bstack.yml is missing required fields (name, version, canonical_skills_dir).");
    }
  } catch (err) {
    errors.push(`Failed to parse config/bstack.yml: ${err.message}`);
  }

  try {
    const catData = parseYaml(fs.readFileSync(path.join(repoRoot, "config", "categories.yml"), "utf8"));
    if (!Array.isArray(catData.categories) || catData.categories.length === 0) {
      errors.push("config/categories.yml must define a non-empty 'categories' list.");
    } else {
      categories = catData.categories;
      const seenCatIds = new Set();
      for (const cat of categories) {
        if (!cat.id || !cat.name || !cat.path) {
          errors.push(`Invalid category entry in config/categories.yml: ${JSON.stringify(cat)}`);
          continue;
        }
        if (seenCatIds.has(cat.id)) {
          errors.push(`Duplicate category id in config/categories.yml: ${cat.id}`);
        }
        seenCatIds.add(cat.id);
        if (!isDirectory(path.join(repoRoot, cat.path))) {
          errors.push(`Category directory missing: ${cat.path}`);
        }
      }
    }
  } catch (err) {
    errors.push(`Failed to parse config/categories.yml: ${err.message}`);
  }

  try {
    const platData = parseYaml(fs.readFileSync(path.join(repoRoot, "config", "platforms.yml"), "utf8"));
    if (!Array.isArray(platData.platforms) || platData.platforms.length === 0) {
      errors.push("config/platforms.yml must define a non-empty 'platforms' list.");
    } else {
      platforms = platData.platforms;
      const seenPlatIds = new Set();
      for (const plat of platforms) {
        if (!plat.id || !plat.adapter_manifest || !plat.user_skills_path || !plat.project_skills_path) {
          errors.push(`Invalid platform entry in config/platforms.yml: ${JSON.stringify(plat)}`);
          continue;
        }
        if (seenPlatIds.has(plat.id)) {
          errors.push(`Duplicate platform id in config/platforms.yml: ${plat.id}`);
        }
        seenPlatIds.add(plat.id);
        const manifestFull = path.join(repoRoot, plat.adapter_manifest);
        if (!exists(manifestFull)) {
          errors.push(`Adapter manifest missing for platform "${plat.id}": ${plat.adapter_manifest}`);
        } else {
          try {
            const manifest = readJson(manifestFull);
            if (manifest.id !== plat.id) {
              errors.push(`Adapter manifest id "${manifest.id}" does not match platform id "${plat.id}" in ${plat.adapter_manifest}.`);
            }
            if (manifest.userSkillsPath && manifest.userSkillsPath !== plat.user_skills_path) {
              errors.push(`Adapter manifest userSkillsPath "${manifest.userSkillsPath}" disagrees with config/platforms.yml "${plat.user_skills_path}" for "${plat.id}".`);
            }
            if (manifest.projectSkillsPath && manifest.projectSkillsPath !== plat.project_skills_path) {
              errors.push(`Adapter manifest projectSkillsPath "${manifest.projectSkillsPath}" disagrees with config/platforms.yml "${plat.project_skills_path}" for "${plat.id}".`);
            }
            if (typeof manifest.supportsSymlinks === "boolean" && typeof plat.supports_symlinks === "boolean" && manifest.supportsSymlinks !== plat.supports_symlinks) {
              errors.push(`Adapter manifest supportsSymlinks (${manifest.supportsSymlinks}) disagrees with config/platforms.yml (${plat.supports_symlinks}) for "${plat.id}".`);
            }
          } catch (err) {
            errors.push(`Invalid JSON in adapter manifest ${plat.adapter_manifest}: ${err.message}`);
          }
        }
      }
    }
  } catch (err) {
    errors.push(`Failed to parse config/platforms.yml: ${err.message}`);
  }

  try {
    const extData = parseYaml(fs.readFileSync(path.join(repoRoot, "integrations", "external-skills.yml"), "utf8"));
    if (!Array.isArray(extData.external_skills)) {
      errors.push("integrations/external-skills.yml must define an 'external_skills' list.");
    } else {
      const seenExt = new Set();
      for (const ext of extData.external_skills) {
        if (!ext.id || !ext.external_source || !ext.original_name || !ext.local_install_status) {
          errors.push(`Invalid external skill entry in integrations/external-skills.yml: ${JSON.stringify(ext)}`);
          continue;
        }
        if (seenExt.has(ext.id)) {
          errors.push(`Duplicate external skill id: ${ext.id}`);
        }
        seenExt.add(ext.id);
      }
    }
  } catch (err) {
    errors.push(`Failed to parse integrations/external-skills.yml: ${err.message}`);
  }
  checks.push("config-and-adapters");

  // 3. Validate SKILL-TEMPLATE.md
  const templatePath = path.join(repoRoot, "templates", "SKILL-TEMPLATE.md");
  if (exists(templatePath)) {
    const parsed = parseFrontmatter(fs.readFileSync(templatePath, "utf8"));
    if (parsed.error) {
      errors.push(`templates/SKILL-TEMPLATE.md: ${parsed.error}`);
    } else {
      const fmRes = validateSkillFrontmatter(parsed.data, null, { allowPlaceholder: true });
      for (const e of fmRes.errors) errors.push(`templates/SKILL-TEMPLATE.md: ${e}`);
      for (const w of fmRes.warnings) warnings.push(`templates/SKILL-TEMPLATE.md: ${w}`);
    }
  }
  checks.push("skill-template");

  // 4. Validate any canonical skills under skills/<category>/<skill-name>/
  const skills = discoverSkills(repoRoot, categories);
  const seenSkillNames = new Map();
  const skillRecords = [];
  let alwaysLoadedChars = 0;
  let brokenSkillRefs = 0;
  const ALWAYS_LOADED_WARN_TOKENS = 2600;
  const ALWAYS_LOADED_MAX_TOKENS = 3400;
  const localRefRe = /(?:^|[\s`("'])(references\/[a-zA-Z0-9._/-]+\.md|scripts\/[a-zA-Z0-9._/-]+\.[a-zA-Z0-9]+)/g;

  for (const skill of skills) {
    const skillRel = `skills/${skill.category}/${skill.dirName}`;
    if (!skill.hasSkillMd) {
      errors.push(`Skill directory missing SKILL.md: ${skillRel}`);
      continue;
    }
    if (skill.frontmatter.error) {
      errors.push(`${skillRel}/SKILL.md: ${skill.frontmatter.error}`);
      continue;
    }
    const fmRes = validateSkillFrontmatter(skill.frontmatter.data, skill.dirName);
    for (const e of fmRes.errors) errors.push(`${skillRel}/SKILL.md: ${e}`);
    for (const w of fmRes.warnings) warnings.push(`${skillRel}/SKILL.md: ${w}`);

    const name = skill.frontmatter.data?.name || "";
    const desc = skill.frontmatter.data?.description || "";
    alwaysLoadedChars += name.length + desc.length;
    if (desc.length > 400) {
      warnings.push(`${skillRel}/SKILL.md: description is ${desc.length} chars (target <=400 for lean startup context).`);
    }

    if (name) {
      if (seenSkillNames.has(name)) {
        errors.push(`Duplicate skill name "${name}" found in both "${seenSkillNames.get(name)}" and "${skill.category}/${skill.dirName}".`);
      } else {
        seenSkillNames.set(name, `${skill.category}/${skill.dirName}`);
      }
    }

    const skillDir = path.join(repoRoot, "skills", skill.category, skill.dirName);
    const skillRaw = fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
    skillRecords.push({
      id: `${skill.category}/${skill.dirName}`,
      name,
      category: skill.category,
      description: desc,
      raw: skillRaw,
    });
    const lineCount = skillRaw.replace(/\r?\n$/, "").split(/\r?\n/).length;
    if (lineCount > 500) {
      errors.push(`${skillRel}/SKILL.md: ${lineCount} lines exceeds 500-line ceiling (move detail to references/).`);
    } else if (lineCount > 300) {
      warnings.push(`${skillRel}/SKILL.md: ${lineCount} lines exceeds 300-line target.`);
    }

    const skillScannable = skillRaw.replace(/```[\s\S]*?```/g, "");
    const seenRefs = new Set();
    let refMatch;
    localRefRe.lastIndex = 0;
    while ((refMatch = localRefRe.exec(skillScannable)) !== null) {
      const refPath = refMatch[1];
      if (seenRefs.has(refPath)) continue;
      seenRefs.add(refPath);
      if (!exists(path.join(skillDir, refPath))) {
        brokenSkillRefs++;
        errors.push(`${skillRel}/SKILL.md: missing referenced local file "${refPath}".`);
      }
    }
  }
  const alwaysLoadedEstTokens = Math.ceil(alwaysLoadedChars / 4);
  const allowlist = Array.isArray(bstack?.explicit_only_allowlist)
    ? bstack.explicit_only_allowlist
    : ["bstack-mode", "dictation-intent"];
  const allowlistSet = new Set(allowlist);
  let explicitOnlyChars = 0;
  for (const skill of skills) {
    if (!skill.hasSkillMd || skill.frontmatter?.error) continue;
    const name = skill.frontmatter.data?.name || "";
    if (!allowlistSet.has(name)) continue;
    const desc = skill.frontmatter.data?.description || "";
    explicitOnlyChars += name.length + desc.length;
  }
  const explicitOnlyEstTokens = Math.ceil(explicitOnlyChars / 4);
  for (const entry of allowlist) {
    if (!seenSkillNames.has(entry)) {
      errors.push(`config/bstack.yml explicit_only_allowlist references unknown skill "${entry}".`);
    }
  }
  if (alwaysLoadedEstTokens > ALWAYS_LOADED_MAX_TOKENS) {
    errors.push(`Total always-loaded skill metadata (~${alwaysLoadedEstTokens} tok, ${alwaysLoadedChars} chars) exceeds ${ALWAYS_LOADED_MAX_TOKENS}-token ceiling.`);
  } else if (alwaysLoadedEstTokens > ALWAYS_LOADED_WARN_TOKENS) {
    warnings.push(`Total always-loaded skill metadata (~${alwaysLoadedEstTokens} tok, ${alwaysLoadedChars} chars) exceeds ${ALWAYS_LOADED_WARN_TOKENS}-token target.`);
  }
  checks.push("native-skills", "context-budget-and-refs");

  // 4b. Skill overlap detection & dependency graph validation
  const overlaps = analyzeSkillOverlaps(skillRecords);
  for (const ov of overlaps) {
    warnings.push(`High positive-trigger overlap (${ov.jaccard}) between "${ov.a}" and "${ov.b}" [shared: ${ov.shared.join(", ")}].`);
  }
  const depGraph = analyzeDependencyGraph(skillRecords);
  for (const br of depGraph.brokenCrossRefs) {
    errors.push(`skills/${br.from}/SKILL.md: broken cross-skill reference "skills/${br.target}".`);
  }
  for (const cyc of depGraph.cycles) {
    warnings.push(`Skill dependency cycle detected: ${cyc.join(" -> ")}.`);
  }
  checks.push("skill-overlap-and-deps");

  // 5. Validate Obsidian Vault internal [[wikilinks]]
  const brainDir = path.join(repoRoot, "brain");
  let brokenLinks = 0;
  let totalLinks = 0;
  if (isDirectory(brainDir)) {
    const notes = collectObsidianNotes(brainDir);
    for (const rel of notes.files) {
      const full = path.join(brainDir, rel);
      const raw = stripCodeBlocksAndInlineCode(fs.readFileSync(full, "utf8"));
      const re = /\[\[([^\]]+)\]\]/g;
      let match;
      while ((match = re.exec(raw)) !== null) {
        totalLinks++;
        const targetRaw = match[1].split("|")[0].replace(/\\$/, "").split("#")[0].trim();
        if (!targetRaw) continue;
        const normalized = targetRaw.replace(/\\/g, "/").replace(/\.md$/i, "").toLowerCase();
        const foundExact = notes.byRelNoExt.has(normalized);
        const foundBase = !normalized.includes("/") && notes.byBasename.has(normalized);
        if (!foundExact && !foundBase) {
          brokenLinks++;
          errors.push(`Broken Obsidian wikilink in brain/${rel}: [[${match[1]}]]`);
        } else if (!foundExact && foundBase && notes.byBasename.get(normalized).length > 1) {
          warnings.push(`Ambiguous Obsidian wikilink in brain/${rel}: [[${match[1]}]] matches multiple notes (${notes.byBasename.get(normalized).join(", ")}).`);
        }
      }
    }
  }
  checks.push("obsidian-wikilinks");

  return {
    ok: errors.length === 0,
    repoRoot,
    checks,
    stats: {
      categories: categories.length,
      platforms: platforms.length,
      nativeSkills: skills.length,
      alwaysLoadedChars,
      alwaysLoadedEstTokens,
      explicitOnlyChars,
      explicitOnlyEstTokens,
      explicitOnlyAllowlistCount: allowlistSet.size,
      brokenSkillRefs,
      overlapWarnings: overlaps.length,
      depGraphEdges: depGraph.edgeCount,
      depGraphCycles: depGraph.cycles.length,
      brokenCrossSkillRefs: depGraph.brokenCrossRefs.length,
      obsidianLinksChecked: totalLinks,
      brokenObsidianLinks: brokenLinks,
    },
    overlaps,
    depGraph,
    errors,
    warnings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let repoRoot = DEFAULT_REPO_ROOT;
  let json = false;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--repo-root") {
      if (i + 1 >= args.length) {
        console.error("Missing value for --repo-root");
        process.exit(1);
      }
      repoRoot = path.resolve(args[++i]);
    } else if (args[i] === "--json") {
      json = true;
    } else if (args[i] === "--help" || args[i] === "-h") {
      console.log("Usage: node scripts/validate/validate.mjs [--repo-root <path>] [--json]");
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${args[i]}`);
      process.exit(1);
    }
  }

  const result = runValidation(repoRoot);
  if (json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`Bstack validation: ${result.ok ? "PASS" : "FAIL"}`);
    console.log(`Checks: ${result.checks.join(", ")}`);
    console.log(
      `Stats: categories=${result.stats.categories}, platforms=${result.stats.platforms}, nativeSkills=${result.stats.nativeSkills}, alwaysLoaded~=${result.stats.alwaysLoadedEstTokens}tok (${result.stats.alwaysLoadedChars}ch), explicitOnly~=${result.stats.explicitOnlyEstTokens}tok (${result.stats.explicitOnlyAllowlistCount} auto), brokenSkillRefs=${result.stats.brokenSkillRefs}, overlaps=${result.stats.overlapWarnings}, depEdges=${result.stats.depGraphEdges}, depCycles=${result.stats.depGraphCycles}, obsidianLinks=${result.stats.obsidianLinksChecked}, brokenLinks=${result.stats.brokenObsidianLinks}`
    );
    if (result.warnings.length > 0) {
      console.log(`\nWarnings (${result.warnings.length}):`);
      for (const w of result.warnings) console.log(`  - ${w}`);
    }
    if (result.errors.length > 0) {
      console.log(`\nErrors (${result.errors.length}):`);
      for (const e of result.errors) console.log(`  - ${e}`);
    }
  }
  process.exit(result.ok ? 0 : 1);
}

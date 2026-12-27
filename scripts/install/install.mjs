import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { loadConfig, discoverSkills, DEFAULT_REPO_ROOT } from "../lib/config.mjs";
import {
  expandHome,
  sha256File,
  exists,
  ensureDir,
  listFilesRecursive,
  isPathInside,
  isSymlink,
  readJson,
  writeJson,
} from "../lib/fs-utils.mjs";
import { validateSkillFrontmatter } from "../lib/frontmatter.mjs";

function parseArgs(argv) {
  const opts = {
    platform: null,
    scope: "user",
    projectRoot: process.cwd(),
    dest: null,
    category: null,
    skill: null,
    mode: "copy",
    dryRun: false,
    json: false,
    repoRoot: DEFAULT_REPO_ROOT,
  };
  function requireVal(flag, idx) {
    if (idx >= argv.length || argv[idx] === undefined) {
      throw new Error(`Missing value for option ${flag}.`);
    }
    return argv[idx];
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--platform") opts.platform = requireVal(arg, ++i);
    else if (arg === "--scope") opts.scope = requireVal(arg, ++i);
    else if (arg === "--project-root") opts.projectRoot = requireVal(arg, ++i);
    else if (arg === "--dest") opts.dest = requireVal(arg, ++i);
    else if (arg === "--category") opts.category = requireVal(arg, ++i);
    else if (arg === "--skill") opts.skill = requireVal(arg, ++i);
    else if (arg === "--mode") opts.mode = requireVal(arg, ++i);
    else if (arg === "--repo-root") opts.repoRoot = path.resolve(requireVal(arg, ++i));
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function resolveDestination(platform, opts) {
  if (opts.dest) return path.resolve(expandHome(opts.dest));
  if (opts.scope === "project") {
    return path.resolve(opts.projectRoot, platform.project_skills_path);
  }
  if (opts.scope === "user") {
    return path.resolve(expandHome(platform.user_skills_path));
  }
  throw new Error(`Invalid --scope "${opts.scope}". Expected "user" or "project".`);
}

function detectPlatformEnvironment(platform) {
  const userDir = path.resolve(expandHome(platform.user_skills_path));
  const parentDir = path.dirname(userDir);
  return {
    os: process.platform,
    arch: process.arch,
    userSkillsPath: userDir,
    userSkillsExists: exists(userDir),
    platformHomeExists: exists(parentDir),
  };
}

function loadManifest(manifestPath, platformId, mode) {
  if (!exists(manifestPath)) {
    return { schemaVersion: 1, platform: platformId, mode, updatedAt: null, skills: {} };
  }
  const parsed = readJson(manifestPath);
  if (!parsed || typeof parsed !== "object" || !parsed.skills || typeof parsed.skills !== "object" || Array.isArray(parsed.skills)) {
    throw new Error(`Invalid manifest file at ${manifestPath}`);
  }
  return parsed;
}

export function runInstall(rawOpts = {}) {
  const opts = {
    platform: null,
    scope: "user",
    projectRoot: process.cwd(),
    dest: null,
    category: null,
    skill: null,
    mode: "copy",
    dryRun: false,
    syncOnly: false,
    repoRoot: DEFAULT_REPO_ROOT,
    ...rawOpts,
  };

  if (!opts.platform) {
    throw new Error("Missing required option: --platform <cursor|claude-code|codex|antigravity|all>");
  }
  if (opts.mode !== "copy" && opts.mode !== "symlink") {
    throw new Error(`Invalid --mode "${opts.mode}". Expected "copy" or "symlink".`);
  }

  const config = loadConfig(opts.repoRoot);
  const manifestName = config.bstack.state_file_name || ".bstack-manifest.json";
  const legacyManifestName = ".bapstack-manifest.json";

  const targetPlatforms =
    opts.platform === "all"
      ? config.platforms
      : config.platforms.filter((p) => p.id === opts.platform);

  if (targetPlatforms.length === 0) {
    const valid = config.platforms.map((p) => p.id).join(", ");
    throw new Error(`Unknown platform "${opts.platform}". Valid platforms: ${valid}, all`);
  }

  if (opts.dest && targetPlatforms.length > 1) {
    throw new Error("Cannot combine --dest with --platform all.");
  }

  let skills = discoverSkills(config.repoRoot, config.categories);
  if (opts.category) {
    const validCat = config.categories.some((c) => c.id === opts.category);
    if (!validCat) {
      throw new Error(`Unknown category "${opts.category}".`);
    }
    skills = skills.filter((s) => s.category === opts.category);
  }
  if (opts.skill) {
    skills = skills.filter((s) => s.name === opts.skill || s.dirName === opts.skill);
  }

  const report = {
    operation: opts.syncOnly ? "sync" : "install",
    os: `${os.platform()} ${os.release()}`,
    mode: opts.mode,
    dryRun: opts.dryRun,
    platforms: [],
  };

  for (const platform of targetPlatforms) {
    const destRoot = resolveDestination(platform, opts);
    const manifestPath = path.join(destRoot, manifestName);
    const legacyManifestPath = path.join(destRoot, legacyManifestName);
    const readManifestPath = !exists(manifestPath) && exists(legacyManifestPath) ? legacyManifestPath : manifestPath;
    const protectedEntries = new Set(platform.adapter?.protectedEntries || []);
    const envInfo = detectPlatformEnvironment(platform);

    const pReport = {
      platform: platform.id,
      destination: destRoot,
      detected: envInfo,
      installed: [],
      updated: [],
      unchanged: [],
      skippedConflict: [],
      unsupported: [],
      errors: [],
      notes: [],
    };

    if (skills.length === 0) {
      pReport.notes.push("No matching native skills found in canonical skills/ directory.");
      report.platforms.push(pReport);
      continue;
    }

    let manifest;
    try {
      manifest = loadManifest(readManifestPath, platform.id, opts.mode);
    } catch (err) {
      pReport.errors.push(err.message);
      report.platforms.push(pReport);
      continue;
    }

    let manifestDirty = false;
    const selectedSkills = opts.syncOnly
      ? skills.filter((s) => Boolean(manifest.skills[s.name]))
      : skills;

    if (opts.syncOnly && selectedSkills.length === 0) {
      pReport.notes.push("No previously installed Bstack skills recorded in manifest to sync.");
      report.platforms.push(pReport);
      continue;
    }

    const seenSkillNames = new Set();
    for (const skill of selectedSkills) {
      if (seenSkillNames.has(skill.name)) {
        pReport.errors.push(`Duplicate skill name "${skill.name}" detected across categories; aborting install for duplicate.`);
        continue;
      }
      seenSkillNames.add(skill.name);
      if (protectedEntries.has(skill.name)) {
        pReport.errors.push(`Refusing to touch protected entry "${skill.name}" on platform ${platform.id}.`);
        continue;
      }

      if (!skill.hasSkillMd) {
        pReport.errors.push(`Skill "${skill.dirName}" in category "${skill.category}" is missing SKILL.md.`);
        continue;
      }

      if (skill.frontmatter?.error) {
        pReport.errors.push(`Skill "${skill.name}": ${skill.frontmatter.error}`);
        continue;
      }

      const fmCheck = validateSkillFrontmatter(skill.frontmatter.data, skill.dirName);
      if (fmCheck.errors.length > 0) {
        pReport.errors.push(`Skill "${skill.name}" failed frontmatter validation: ${fmCheck.errors.join(" ")}`);
        continue;
      }

      // Check unsupported/experimental features against adapter manifest
      const expFields = platform.adapter?.experimentalFrontmatterFields || [];
      for (const field of expFields) {
        if (skill.frontmatter.data[field] !== undefined) {
          pReport.unsupported.push({
            skill: skill.name,
            feature: field,
            reason: `Experimental frontmatter field may not be supported by ${platform.name}.`,
          });
        }
      }

      const targetSkillDir = path.join(destRoot, skill.name);
      if (!isPathInside(targetSkillDir, destRoot) || targetSkillDir === destRoot) {
        pReport.errors.push(`Unsafe destination path computed for skill "${skill.name}".`);
        continue;
      }

      if (opts.mode === "symlink") {
        if (exists(targetSkillDir) && !isSymlink(targetSkillDir)) {
          pReport.skippedConflict.push({
            skill: skill.name,
            file: ".",
            reason: "Destination directory already exists and is not a symlink.",
          });
          continue;
        }
        if (isSymlink(targetSkillDir)) {
          const stripUnc = (p) => p.replace(/^\\\\\?\\/, "");
          const normPath = (p) => {
            const clean = path.resolve(stripUnc(p));
            return process.platform === "win32" ? clean.toLowerCase() : clean;
          };
          const currentTarget = path.resolve(path.dirname(targetSkillDir), stripUnc(fs.readlinkSync(targetSkillDir)));
          if (normPath(currentTarget) === normPath(skill.skillDir)) {
            pReport.unchanged.push(skill.name);
            continue;
          }
          pReport.skippedConflict.push({
            skill: skill.name,
            file: ".",
            reason: `Symlink points to a different target: ${currentTarget}`,
          });
          continue;
        }
        if (!opts.dryRun) {
          try {
            ensureDir(destRoot);
            fs.symlinkSync(skill.skillDir, targetSkillDir, process.platform === "win32" ? "junction" : "dir");
            manifest.skills[skill.name] = { category: skill.category, mode: "symlink", files: {} };
            manifestDirty = true;
          } catch (err) {
            pReport.errors.push(`Failed to create symlink for "${skill.name}": ${err.message}. Try --mode copy.`);
            continue;
          }
        }
        pReport.installed.push(skill.name);
        continue;
      }

      // Copy mode with SHA-256 baseline conflict detection & symlink safety
      if (isSymlink(targetSkillDir)) {
        pReport.skippedConflict.push({
          skill: skill.name,
          file: ".",
          reason: "Destination directory is a symlink; refusing to write through it in copy mode.",
        });
        continue;
      }

      const relFiles = listFilesRecursive(skill.skillDir);
      const recordedFiles = manifest.skills[skill.name]?.files || {};
      const nextFiles = { ...recordedFiles };
      let skillAction = "unchanged";
      let skillHadConflict = false;
      let skillFilesDirty = false;

      for (const rel of relFiles) {
        const srcFile = path.join(skill.skillDir, rel);
        const destFile = path.join(targetSkillDir, rel);
        if (!isPathInside(destFile, targetSkillDir)) {
          pReport.errors.push(`Unsafe relative file path "${rel}" in skill "${skill.name}".`);
          continue;
        }
        // Reject symlinks on any existing target segment inside targetSkillDir
        if (isSymlink(destFile)) {
          skillHadConflict = true;
          pReport.skippedConflict.push({
            skill: skill.name,
            file: rel,
            reason: "Destination path is a symlink; refusing to follow or overwrite it in copy mode.",
          });
          continue;
        }
        const srcHash = sha256File(srcFile);
        const prevHash = recordedFiles[rel];

        if (!exists(destFile)) {
          if (!opts.dryRun) {
            ensureDir(path.dirname(destFile));
            fs.copyFileSync(srcFile, destFile);
            nextFiles[rel] = srcHash;
            manifestDirty = true;
            skillFilesDirty = true;
          }
          if (skillAction === "unchanged") {
            skillAction = Object.keys(recordedFiles).length === 0 ? "installed" : "updated";
          }
          continue;
        }

        const destStat = fs.lstatSync(destFile);
        if (!destStat.isFile()) {
          skillHadConflict = true;
          pReport.skippedConflict.push({
            skill: skill.name,
            file: rel,
            reason: "Destination path is not a regular file (directory or special entry).",
          });
          continue;
        }

        const destHash = sha256File(destFile);
        if (destHash === srcHash) {
          if (prevHash !== srcHash && !opts.dryRun) {
            nextFiles[rel] = srcHash;
            manifestDirty = true;
            skillFilesDirty = true;
          }
          continue;
        }

        // Destination differs from source: only overwrite if destination still matches recorded baseline
        if (prevHash && destHash === prevHash) {
          if (!opts.dryRun) {
            ensureDir(path.dirname(destFile));
            fs.copyFileSync(srcFile, destFile);
            nextFiles[rel] = srcHash;
            manifestDirty = true;
            skillFilesDirty = true;
          }
          skillAction = "updated";
        } else {
          skillHadConflict = true;
          pReport.skippedConflict.push({
            skill: skill.name,
            file: rel,
            reason: prevHash
              ? "Destination file was modified locally since last Bstack install."
              : "Destination file already exists and is not tracked by Bstack.",
          });
        }
      }

      if (!opts.dryRun && (skillAction !== "unchanged" || skillFilesDirty || !manifest.skills[skill.name])) {
        if (!skillHadConflict || Object.keys(nextFiles).length > 0) {
          manifest.skills[skill.name] = { category: skill.category, mode: "copy", files: nextFiles };
          manifestDirty = true;
        }
      }

      if (skillHadConflict && skillAction === "unchanged") {
        // Already recorded under skippedConflict
      } else if (skillAction === "installed") {
        pReport.installed.push(skill.name);
      } else if (skillAction === "updated") {
        pReport.updated.push(skill.name);
      } else if (!skillHadConflict) {
        pReport.unchanged.push(skill.name);
      }
    }

    if (!opts.dryRun && manifestDirty) {
      manifest.platform = platform.id;
      manifest.mode = opts.mode;
      manifest.updatedAt = new Date().toISOString();
      writeJson(manifestPath, manifest);
    }

    report.platforms.push(pReport);
  }

  return report;
}

function formatReport(report) {
  const lines = [
    `Bstack ${report.operation} report (os: ${report.os}, mode: ${report.mode}, dryRun: ${report.dryRun})`,
  ];
  for (const p of report.platforms) {
    lines.push(`\nPlatform: ${p.platform} -> ${p.destination}`);
    lines.push(`  Installed: ${p.installed.length} | Updated: ${p.updated.length} | Unchanged: ${p.unchanged.length} | Conflicts: ${p.skippedConflict.length} | Errors: ${p.errors.length}`);
    for (const note of p.notes) lines.push(`  Note: ${note}`);
    for (const u of p.unsupported) lines.push(`  Unsupported warning [${u.skill}/${u.feature}]: ${u.reason}`);
    for (const c of p.skippedConflict) lines.push(`  Conflict [${c.skill}/${c.file}]: ${c.reason}`);
    for (const e of p.errors) lines.push(`  Error: ${e}`);
  }
  return lines.join("\n");
}

function printHelp() {
  console.log(`Usage: node scripts/install/install.mjs --platform <cursor|claude-code|codex|antigravity|all> [options]

Options:
  --scope <user|project>   Install scope (default: user)
  --project-root <path>    Project root when --scope project is used
  --dest <path>            Explicit destination override (single platform only)
  --category <id>          Install only skills in the specified category
  --skill <name>           Install only the named skill
  --mode <copy|symlink>    Install mode (default: copy)
  --dry-run                Preview actions without writing any files
  --json                   Output machine-readable JSON report
  --help, -h               Show this help message`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      printHelp();
      process.exit(0);
    }
    const report = runInstall(opts);
    if (opts.json) console.log(JSON.stringify(report, null, 2));
    else console.log(formatReport(report));
    const hasErrors = report.platforms.some((p) => p.errors.length > 0);
    process.exit(hasErrors ? 1 : 0);
  } catch (err) {
    console.error(`Install error: ${err.message}`);
    process.exit(1);
  }
}

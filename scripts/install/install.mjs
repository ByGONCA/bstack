import crypto from "node:crypto";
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
    modeExplicit: false,
    explicitOnly: false,
    noExplicitOnly: false,
    addNew: false,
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
    else if (arg === "--mode") {
      opts.mode = requireVal(arg, ++i);
      opts.modeExplicit = true;
    } else if (arg === "--repo-root") opts.repoRoot = path.resolve(requireVal(arg, ++i));
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--explicit-only") opts.explicitOnly = true;
    else if (arg === "--no-explicit-only") opts.noExplicitOnly = true;
    else if (arg === "--add-new") opts.addNew = true;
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

const DEFAULT_MODEL_INVOCABLE_ALLOWLIST = ["bstack-mode", "dictation-intent"];

function injectDisableModelInvocation(content) {
  const match = content.match(/^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/);
  if (!match) return content;
  const [, open, body, close] = match;
  if (/^disable-model-invocation:/m.test(body)) return content;
  const eol = open.includes("\r\n") ? "\r\n" : "\n";
  return `${open}${body}${eol}disable-model-invocation: true${close}${content.slice(match[0].length)}`;
}

function pruneEmptyDirs(dirPath, stopAtDir) {
  let current = path.resolve(dirPath);
  const boundary = path.resolve(stopAtDir);
  while (isPathInside(current, boundary)) {
    if (!exists(current) || isSymlink(current)) break;
    let entries;
    try {
      entries = fs.readdirSync(current);
    } catch {
      break;
    }
    if (entries.length > 0) break;
    try {
      fs.rmdirSync(current);
    } catch {
      break;
    }
    if (current === boundary) break;
    current = path.dirname(current);
  }
}

function removeEmptySubdirs(rootDir) {
  if (!exists(rootDir) || isSymlink(rootDir)) return;
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.isSymbolicLink()) continue;
    const sub = path.join(rootDir, entry.name);
    removeEmptySubdirs(sub);
    try {
      if (fs.readdirSync(sub).length === 0) fs.rmdirSync(sub);
    } catch {
      // Ignore if non-empty or inaccessible
    }
  }
}

function sha256Buffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function hasSymlinkSegment(rootDir, targetPath) {
  const relPath = path.relative(rootDir, targetPath);
  if (!relPath || relPath.startsWith("..")) return false;
  let current = rootDir;
  if (isSymlink(current)) return true;
  for (const part of relPath.split(path.sep)) {
    if (!part) continue;
    current = path.join(current, part);
    if (isSymlink(current)) return true;
  }
  return false;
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
    modeExplicit: false,
    explicitOnly: false,
    noExplicitOnly: false,
    addNew: false,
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
  const modelInvocableAllowlist = new Set(
    Array.isArray(config.bstack.explicit_only_allowlist)
      ? config.bstack.explicit_only_allowlist
      : DEFAULT_MODEL_INVOCABLE_ALLOWLIST
  );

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

  const allSkills = discoverSkills(config.repoRoot, config.categories);
  let skills = allSkills;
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

    if (skills.length === 0 && !opts.syncOnly) {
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
    const effectiveMode =
      opts.syncOnly && !opts.modeExplicit && (manifest.mode === "copy" || manifest.mode === "symlink")
        ? manifest.mode
        : opts.mode;
    pReport.mode = effectiveMode;

    const newlyAvailableSkills = opts.syncOnly
      ? skills.filter((s) => !manifest.skills[s.name])
      : [];
    const selectedSkills = opts.syncOnly
      ? opts.addNew
        ? skills
        : skills.filter((s) => Boolean(manifest.skills[s.name]))
      : skills;

    if (opts.syncOnly && !opts.addNew && newlyAvailableSkills.length > 0 && Object.keys(manifest.skills).length > 0) {
      const names = newlyAvailableSkills.map((s) => s.name);
      const preview = names.length <= 5 ? names.join(", ") : `${names.slice(0, 5).join(", ")} (+${names.length - 5} more)`;
      pReport.notes.push(`${newlyAvailableSkills.length} new canonical skill(s) available (${preview}); pass --add-new or run install.mjs to install them.`);
    }

    if (opts.syncOnly && selectedSkills.length === 0 && Object.keys(manifest.skills).length === 0) {
      pReport.notes.push("No previously installed Bstack skills recorded in manifest to sync.");
      report.platforms.push(pReport);
      continue;
    }

    if (effectiveMode === "copy" && isSymlink(destRoot)) {
      pReport.errors.push(`Destination root is a symlink; refusing to write through it in copy mode: ${destRoot}`);
      report.platforms.push(pReport);
      continue;
    }

    if (effectiveMode === "symlink" && opts.explicitOnly) {
      pReport.notes.push("Option --explicit-only is ignored in symlink mode (canonical SKILL.md files are never modified).");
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

      if (effectiveMode === "symlink") {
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
      const currentRelSet = new Set(relFiles);
      const recordedFiles = manifest.skills[skill.name]?.files || {};
      const nextFiles = { ...recordedFiles };
      const supportsDisableModelInv = (platform.adapter?.proprietaryOptionalFields || []).includes("disable-model-invocation");
      const prevExplicitOnly = Boolean(manifest.skills[skill.name]?.explicitOnly);
      const effectiveExplicitOnly = opts.noExplicitOnly ? false : opts.explicitOnly || prevExplicitOnly;
      if (!opts.syncOnly && !opts.explicitOnly && !opts.noExplicitOnly && prevExplicitOnly && !pReport.notes.some((n) => n.includes("--no-explicit-only"))) {
        pReport.notes.push("Preserving explicitOnly from existing manifest on reinstall (pass --no-explicit-only to disable).");
      }
      const shouldInjectExplicitOnly =
        effectiveExplicitOnly &&
        supportsDisableModelInv &&
        !modelInvocableAllowlist.has(skill.name);
      if (opts.explicitOnly && !supportsDisableModelInv && !pReport.notes.some((n) => n.includes("disable-model-invocation"))) {
        pReport.notes.push(`Platform ${platform.id} does not declare disable-model-invocation support; leaving SKILL.md unmodified.`);
      }
      let skillAction = "unchanged";
      let skillHadConflict = false;
      let skillFilesDirty = false;

      // Remove tracked files that no longer exist in canonical source (only if unmodified locally)
      for (const [oldRel, oldHash] of Object.entries(recordedFiles)) {
        if (currentRelSet.has(oldRel)) continue;
        const oldDestFile = path.join(targetSkillDir, oldRel);
        if (!isPathInside(oldDestFile, targetSkillDir)) continue;
        if (hasSymlinkSegment(destRoot, oldDestFile)) {
          skillHadConflict = true;
          pReport.skippedConflict.push({
            skill: skill.name,
            file: oldRel,
            reason: "Refusing to remove orphaned file through a symlink path.",
          });
          continue;
        }
        if (!exists(oldDestFile)) {
          delete nextFiles[oldRel];
          if (!opts.dryRun) {
            manifestDirty = true;
            skillFilesDirty = true;
          }
          continue;
        }
        const oldDestHash = sha256File(oldDestFile);
        if (oldDestHash === oldHash) {
          if (!opts.dryRun) {
            fs.unlinkSync(oldDestFile);
            pruneEmptyDirs(path.dirname(oldDestFile), targetSkillDir);
            delete nextFiles[oldRel];
            manifestDirty = true;
            skillFilesDirty = true;
          }
          skillAction = "updated";
        } else {
          skillHadConflict = true;
          pReport.skippedConflict.push({
            skill: skill.name,
            file: oldRel,
            reason: "File was removed from source but modified locally; keeping destination file.",
          });
        }
      }

      for (const rel of relFiles) {
        const srcFile = path.join(skill.skillDir, rel);
        const destFile = path.join(targetSkillDir, rel);
        if (!isPathInside(destFile, targetSkillDir)) {
          pReport.errors.push(`Unsafe relative file path "${rel}" in skill "${skill.name}".`);
          continue;
        }
        // Reject symlinks on any existing target segment inside destRoot/targetSkillDir
        if (hasSymlinkSegment(destRoot, destFile)) {
          skillHadConflict = true;
          pReport.skippedConflict.push({
            skill: skill.name,
            file: rel,
            reason: "Destination path contains a symlink segment; refusing to follow or overwrite it in copy mode.",
          });
          continue;
        }
        const injectThisFile = shouldInjectExplicitOnly && rel === "SKILL.md";
        const transformedBuf = injectThisFile
          ? Buffer.from(injectDisableModelInvocation(fs.readFileSync(srcFile, "utf8")), "utf8")
          : null;
        const srcHash = transformedBuf ? sha256Buffer(transformedBuf) : sha256File(srcFile);
        const prevHash = recordedFiles[rel];

        if (!exists(destFile)) {
          if (!opts.dryRun) {
            ensureDir(path.dirname(destFile));
            if (transformedBuf) fs.writeFileSync(destFile, transformedBuf);
            else fs.copyFileSync(srcFile, destFile);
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
            if (transformedBuf) fs.writeFileSync(destFile, transformedBuf);
            else fs.copyFileSync(srcFile, destFile);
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
          manifest.skills[skill.name] = {
            category: skill.category,
            mode: "copy",
            ...(shouldInjectExplicitOnly ? { explicitOnly: true } : {}),
            files: nextFiles,
          };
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

    // In syncOnly mode, safely prune tracked skills that were removed from canonical source
    if (opts.syncOnly) {
      const currentSkillNames = new Set(allSkills.map((s) => s.name));
      for (const [oldSkillName, entry] of Object.entries(manifest.skills)) {
        if (currentSkillNames.has(oldSkillName)) continue;
        if (opts.category && entry.category !== opts.category) continue;
        if (opts.skill && oldSkillName !== opts.skill) continue;
        if (entry.mode !== "copy") {
          pReport.notes.push(`Orphaned ${entry.mode} skill "${oldSkillName}" no longer exists in source; remove manually if desired.`);
          continue;
        }
        const oldSkillDir = path.join(destRoot, oldSkillName);
        if (!isPathInside(oldSkillDir, destRoot) || isSymlink(oldSkillDir) || isSymlink(destRoot)) {
          pReport.skippedConflict.push({
            skill: oldSkillName,
            file: ".",
            reason: "Orphaned skill path is unsafe or a symlink; refusing to delete.",
          });
          continue;
        }
        let orphanConflict = false;
        const oldFiles = entry.files || {};
        for (const [oldRel, oldHash] of Object.entries(oldFiles)) {
          const oldFile = path.join(oldSkillDir, oldRel);
          if (!isPathInside(oldFile, oldSkillDir) || hasSymlinkSegment(destRoot, oldFile)) {
            orphanConflict = true;
            pReport.skippedConflict.push({
              skill: oldSkillName,
              file: oldRel,
              reason: "Orphaned skill file path is unsafe or traverses a symlink; keeping it.",
            });
            continue;
          }
          if (!exists(oldFile)) continue;
          if (sha256File(oldFile) === oldHash) {
            if (!opts.dryRun) fs.unlinkSync(oldFile);
          } else {
            orphanConflict = true;
            pReport.skippedConflict.push({
              skill: oldSkillName,
              file: oldRel,
              reason: "Skill was removed from source but file was modified locally; keeping destination file.",
            });
          }
        }
        if (!orphanConflict) {
          if (!opts.dryRun) {
            try {
              removeEmptySubdirs(oldSkillDir);
              if (exists(oldSkillDir) && fs.readdirSync(oldSkillDir).length === 0) {
                fs.rmdirSync(oldSkillDir);
              }
            } catch {
              // Keep report clean if non-empty dir remains
            }
            delete manifest.skills[oldSkillName];
            manifestDirty = true;
          }
          pReport.updated.push(`${oldSkillName} (removed)`);
        }
      }
    }

    if (!opts.dryRun && manifestDirty) {
      manifest.platform = platform.id;
      manifest.mode = effectiveMode;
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
  --mode <copy|symlink>    Install mode (default: copy; sync preserves manifest mode unless passed)
  --explicit-only          Inject disable-model-invocation: true in installed copies (where supported), keeping config/bstack.yml explicit_only_allowlist active
  --no-explicit-only       Disable preserved explicitOnly mode when reinstalling or syncing
  --add-new                With sync, also install newly added canonical skills not yet in the manifest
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

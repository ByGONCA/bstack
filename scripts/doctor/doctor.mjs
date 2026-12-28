#!/usr/bin/env node
// Bstack cross-platform health & explicit-only doctor.
// Usage:
//   node scripts/doctor/doctor.mjs [--fix-explicit-only] [--json]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_REPO_ROOT, discoverSkills, loadConfig } from "../lib/config.mjs";
import { expandHome, listFilesRecursive } from "../lib/fs-utils.mjs";

function applyDisableModelInvocation(content) {
  const match = content.match(/^(\uFEFF?---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/);
  if (!match) return { changed: false, content };
  if (/^disable-model-invocation:/m.test(match[2])) return { changed: false, content };
  const eol = match[1].includes("\r\n") ? "\r\n" : "\n";
  return {
    changed: true,
    content: `${match[1]}${match[2]}${eol}disable-model-invocation: true${match[3]}${content.slice(match[0].length)}`,
  };
}

export function runDoctor({ repoRoot = DEFAULT_REPO_ROOT, fixExplicitOnly = false, targets = null } = {}) {
  const config = loadConfig(repoRoot);
  const skills = discoverSkills(config.repoRoot, config.categories).filter((s) => s.hasSkillMd);
  const allowlist = new Set(
    Array.isArray(config.bstack.explicit_only_allowlist)
      ? config.bstack.explicit_only_allowlist
      : ["bstack-mode", "dictation-intent"]
  );

  const defaultTargets = [
    { id: "agents", path: path.join(os.homedir(), ".agents", "skills"), supportsDmi: true },
    ...config.platforms.map((p) => ({
      id: p.id,
      path: path.resolve(expandHome(p.user_skills_path)),
      supportsDmi: (p.adapter?.proprietaryOptionalFields || []).includes("disable-model-invocation"),
    })),
  ];
  const scanTargets = targets || defaultTargets;
  const results = [];

  for (const t of scanTargets) {
    const dirExists = fs.existsSync(t.path);
    const entry = {
      id: t.id,
      path: t.path,
      exists: dirExists,
      supportsDmi: Boolean(t.supportsDmi),
      present: 0,
      total: skills.length,
      auto: 0,
      manual: 0,
      autoEstTokens: 0,
      fixed: 0,
      missing: [],
      drifted: [],
    };
    if (!dirExists) {
      results.push(entry);
      continue;
    }

    let autoChars = 0;
    for (const s of skills) {
      const skillDir = path.join(t.path, s.name);
      const mdPath = path.join(skillDir, "SKILL.md");
      if (!fs.existsSync(mdPath)) {
        entry.missing.push(s.name);
        continue;
      }
      entry.present++;
      let raw = fs.readFileSync(mdPath, "utf8");
      const isAllowlisted = allowlist.has(s.name);
      let isManual = /^disable-model-invocation:\s*true$/m.test(raw);

      if (fixExplicitOnly && t.supportsDmi && !isAllowlisted && !isManual) {
        const res = applyDisableModelInvocation(raw);
        if (res.changed) {
          fs.writeFileSync(mdPath, res.content, "utf8");
          raw = res.content;
          isManual = true;
          entry.fixed++;
        }
      }

      if (isManual) {
        entry.manual++;
      } else {
        entry.auto++;
        autoChars += s.name.length + (s.frontmatter?.data?.description || "").length;
      }

      // Check file count/content drift on non-SKILL.md files or body (ignoring dmi line)
      const stripDmi = (str) => str.replace(/\r\n/g, "\n").replace(/^disable-model-invocation:\s*true\n/m, "");
      const canonicalMd = fs.readFileSync(s.skillMdPath, "utf8");
      if (stripDmi(raw) !== stripDmi(canonicalMd)) {
        entry.drifted.push(`${s.name}/SKILL.md`);
      } else {
        for (const rel of listFilesRecursive(s.skillDir)) {
          if (rel === "SKILL.md") continue;
          const srcBuf = fs.readFileSync(path.join(s.skillDir, rel));
          const dstPath = path.join(skillDir, rel);
          if (!fs.existsSync(dstPath) || !srcBuf.equals(fs.readFileSync(dstPath))) {
            entry.drifted.push(`${s.name}/${rel}`);
            break;
          }
        }
      }
    }
    entry.autoEstTokens = Math.ceil(autoChars / 4);
    results.push(entry);
  }

  return {
    nodeVersion: process.version,
    canonicalVersion: config.bstack.version,
    canonicalSkills: skills.length,
    allowlist: [...allowlist],
    targets: results,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let fixExplicitOnly = false;
  let jsonOut = false;
  for (const a of args) {
    if (a === "--fix-explicit-only") fixExplicitOnly = true;
    else if (a === "--json") jsonOut = true;
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/doctor/doctor.mjs [--fix-explicit-only] [--json]");
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${a}`);
      process.exit(1);
    }
  }

  const report = runDoctor({ fixExplicitOnly });
  if (jsonOut) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Bstack doctor (node ${report.nodeVersion}, v${report.canonicalVersion}, ${report.canonicalSkills} skills, allowlist=${report.allowlist.length})`);
    for (const t of report.targets) {
      if (!t.exists) {
        console.log(`  - ${t.id.padEnd(12)} MISSING (${t.path})`);
        continue;
      }
      const fixedNote = t.fixed > 0 ? ` | fixed=${t.fixed}` : "";
      const driftNote = t.drifted.length > 0 ? ` | drift=${t.drifted.length}` : " | drift=0";
      console.log(
        `  - ${t.id.padEnd(12)} ${t.present}/${t.total} | auto=${t.auto} | manual=${t.manual} | ~${t.autoEstTokens}tok${driftNote}${fixedNote}`
      );
    }
  }
}

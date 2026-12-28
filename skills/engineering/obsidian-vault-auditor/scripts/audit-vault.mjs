#!/usr/bin/env node
// Self-contained zero-dependency Obsidian vault auditor.
// Usage: node audit-vault.mjs [vault-path] [--summary] [--limit <n>]
import fs from "node:fs";
import path from "node:path";

const rawArgs = process.argv.slice(2);
let vaultArg = ".";
let summaryOnly = false;
let limit = null;
for (let i = 0; i < rawArgs.length; i++) {
  const a = rawArgs[i];
  if (a === "--summary") summaryOnly = true;
  else if (a === "--limit") {
    if (i + 1 >= rawArgs.length || !/^\d+$/.test(rawArgs[i + 1])) {
      console.error("Invalid or missing integer value for --limit.");
      process.exit(1);
    }
    limit = Number.parseInt(rawArgs[++i], 10);
  } else if (!a.startsWith("-")) vaultArg = a;
  else {
    console.error(`Unknown argument: ${a}`);
    process.exit(1);
  }
}
const vaultRoot = path.resolve(vaultArg);
if (!fs.existsSync(vaultRoot) || !fs.statSync(vaultRoot).isDirectory()) {
  console.error(`Vault directory does not exist or is not a directory: ${vaultRoot}`);
  process.exit(1);
}
const isInsideVault = (candidate) => {
  const rel = path.relative(vaultRoot, path.resolve(candidate));
  return rel === "" || (rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
};
const SKIP_DIRS = new Set([".git", ".obsidian", "node_modules"]);
const SECRET_RE = /(sk-(?:ant-|proj-|svcacct-)?[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----)/;

function walk(dir, base = dir) {
  const files = [];
  const emptyDirs = [];
  if (!fs.existsSync(dir)) return { files, emptyDirs };
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const visible = entries.filter((e) => !SKIP_DIRS.has(e.name));
  if (dir !== base && visible.length === 0) {
    emptyDirs.push(path.relative(base, dir).replace(/\\/g, "/"));
  }
  for (const e of visible) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      const sub = walk(full, base);
      files.push(...sub.files);
      emptyDirs.push(...sub.emptyDirs);
    } else if (e.isFile()) {
      files.push(path.relative(base, full).replace(/\\/g, "/"));
    }
  }
  return { files: files.sort(), emptyDirs: emptyDirs.sort() };
}

function stripCode(md) {
  return md
    .replace(/(`{3,}|~{3,})[\s\S]*?\1/g, "")
    .replace(/`[^`\r\n]*`/g, "");
}

function checkFrontmatter(text) {
  if (!/^---[ \t]*\r?\n/.test(text)) return null;
  const end = text.match(/^---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/);
  if (!end) return "Unclosed YAML frontmatter delimiter (---).";
  if (end[1] && /^\t/m.test(end[1])) return "Tab indentation inside YAML frontmatter.";
  return null;
}

const { files, emptyDirs } = walk(vaultRoot);
const mdFiles = files.filter((f) => f.endsWith(".md"));
const canvasFiles = files.filter((f) => f.endsWith(".canvas"));

const byRel = new Map();
const byBase = new Map();
const allByRel = new Map();
const allByBase = new Map();
const inbound = new Map();
for (const f of files) {
  const lower = f.toLowerCase();
  const base = path.posix.basename(lower);
  allByRel.set(lower, f);
  if (!allByBase.has(base)) allByBase.set(base, []);
  allByBase.get(base).push(f);
}
for (const f of mdFiles) {
  const noExt = f.slice(0, -3).toLowerCase();
  const base = path.posix.basename(noExt);
  byRel.set(noExt, f);
  if (!byBase.has(base)) byBase.set(base, []);
  byBase.get(base).push(f);
  inbound.set(f, 0);
}

function resolveWikilink(targetRaw) {
  const norm = targetRaw.replace(/\\/g, "/").toLowerCase();
  const normNoMd = norm.replace(/\.md$/i, "");
  // 1. Exact path match (markdown without .md, or any vault file with extension)
  if (byRel.has(normNoMd)) return [byRel.get(normNoMd)];
  if (allByRel.has(norm)) return [allByRel.get(norm)];
  // 2. Basename match when no slash
  if (!norm.includes("/")) {
    if (byBase.has(normNoMd)) return byBase.get(normNoMd);
    if (allByBase.has(norm)) return allByBase.get(norm);
    return [];
  }
  // 3. Obsidian shortest-subpath match (e.g. Subdir/Note matching Parent/Subdir/Note.md)
  const suffixMd = `/${normNoMd}`;
  const suffixAny = `/${norm}`;
  const matches = [];
  for (const [k, v] of byRel.entries()) {
    if (k.endsWith(suffixMd)) matches.push(v);
  }
  if (matches.length > 0) return matches;
  for (const [k, v] of allByRel.entries()) {
    if (k.endsWith(suffixAny)) matches.push(v);
  }
  return matches;
}

const duplicateBasenames = [...byBase.entries()]
  .filter(([, arr]) => arr.length > 1)
  .map(([name, paths]) => ({ name, paths }));

const brokenLinks = [];
const malformedFrontmatter = [];
const oversizedNotes = [];
const secretHits = [];
const missingNavPaths = [];
let linksChecked = 0;

for (const rel of mdFiles) {
  const full = path.join(vaultRoot, rel);
  const raw = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "");

  // Secret scan (never output matched value)
  const rawLines = raw.split(/\r?\n/);
  if (rawLines.length > 350) {
    oversizedNotes.push({ file: rel, lines: rawLines.length });
  }
  for (let i = 0; i < rawLines.length; i++) {
    if (SECRET_RE.test(rawLines[i])) {
      secretHits.push({ file: rel, line: i + 1, value: "[REDACTED]" });
    }
  }

  const fmErr = checkFrontmatter(raw);
  if (fmErr) malformedFrontmatter.push({ file: rel, error: fmErr });

  // Strip code blocks & inline code before path/link scanning
  const cleaned = stripCode(raw);

  // Backtick .md path check for Navigation Map & Context Index
  if (/navigation map\.md$|context index\.md$/i.test(rel)) {
    const fencedStripped = raw.replace(/```[\s\S]*?```/g, "");
    const pathRe = /`([^`\r\n]+\.md)`/g;
    let pm;
    while ((pm = pathRe.exec(fencedStripped)) !== null) {
      const target = pm[1].trim();
      if (target.includes("*") || target.includes("<") || target.includes("example")) continue;
      const resolvedNav = path.resolve(vaultRoot, target);
      if (!isInsideVault(resolvedNav) || !fs.existsSync(resolvedNav)) {
        missingNavPaths.push({ file: rel, missingPath: target });
      }
    }
  }

  // Wikilink resolution (ignoring code blocks & inline code)
  const linkRe = /\[\[([^\]]+)\]\]/g;
  let m;
  while ((m = linkRe.exec(cleaned)) !== null) {
    linksChecked++;
    const targetRaw = m[1].split("|")[0].replace(/\\$/, "").split("#")[0].trim();
    if (!targetRaw) continue;
    const resolvedTargets = resolveWikilink(targetRaw);
    if (resolvedTargets.length === 0) {
      brokenLinks.push({ file: rel, link: m[0] });
    } else {
      for (const resolved of resolvedTargets) {
        if (resolved !== rel && inbound.has(resolved)) {
          inbound.set(resolved, (inbound.get(resolved) || 0) + 1);
        }
      }
    }
  }
}

const orphans = mdFiles
  .filter((f) => inbound.get(f) === 0 && path.posix.basename(f).toLowerCase() !== "home.md")
  .map((f) => ({ file: f, isDailyOrLog: /(daily|log)/i.test(f) }));

const invalidCanvases = [];
for (const rel of canvasFiles) {
  const full = path.join(vaultRoot, rel);
  try {
    const data = JSON.parse(fs.readFileSync(full, "utf8").replace(/^\uFEFF/, ""));
    const nodes = Array.isArray(data.nodes) ? data.nodes : [];
    const edges = Array.isArray(data.edges) ? data.edges : [];
    const nodeIds = new Set();
    const issues = [];
    for (const n of nodes) {
      if (typeof n.id !== "string" || n.id.trim() === "" || nodeIds.has(n.id)) {
        issues.push(`Duplicate or missing node id: ${n.id}`);
      } else {
        nodeIds.add(n.id);
      }
      if (n.type === "file") {
        if (typeof n.file !== "string" || n.file.trim() === "") {
          issues.push(`File node ${n.id} is missing a 'file' path.`);
        } else {
          const nodeFile = path.resolve(vaultRoot, n.file);
          if (!isInsideVault(nodeFile) || !fs.existsSync(nodeFile)) {
            issues.push(`Missing or out-of-vault file referenced by node ${n.id}: ${n.file}`);
          }
        }
      }
    }
    const edgeIds = new Set();
    for (const e of edges) {
      if (typeof e.id !== "string" || e.id.trim() === "" || edgeIds.has(e.id)) {
        issues.push(`Duplicate or missing edge id: ${e.id}`);
      } else {
        edgeIds.add(e.id);
      }
      if (!nodeIds.has(e.fromNode)) issues.push(`Dangling fromNode on edge ${e.id}: ${e.fromNode}`);
      if (!nodeIds.has(e.toNode)) issues.push(`Dangling toNode on edge ${e.id}: ${e.toNode}`);
    }
    if (issues.length > 0) invalidCanvases.push({ file: rel, issues });
  } catch (err) {
    invalidCanvases.push({ file: rel, issues: [`Invalid JSON: ${err.message}`] });
  }
}

const cap = (arr) => (limit === null ? arr : arr.slice(0, limit));
const report = summaryOnly
  ? {
      vaultRoot,
      notesCount: mdFiles.length,
      canvasCount: canvasFiles.length,
      linksChecked,
      counts: {
        brokenLinks: brokenLinks.length,
        missingNavPaths: missingNavPaths.length,
        orphans: orphans.length,
        duplicateBasenames: duplicateBasenames.length,
        malformedFrontmatter: malformedFrontmatter.length,
        oversizedNotes: oversizedNotes.length,
        emptyFolders: emptyDirs.length,
        invalidCanvases: invalidCanvases.length,
        secretHits: secretHits.length,
      },
    }
  : {
      vaultRoot,
      notesCount: mdFiles.length,
      canvasCount: canvasFiles.length,
      linksChecked,
      brokenLinks: cap(brokenLinks),
      missingNavPaths: cap(missingNavPaths),
      orphans: cap(orphans),
      duplicateBasenames: cap(duplicateBasenames),
      malformedFrontmatter: cap(malformedFrontmatter),
      oversizedNotes: cap(oversizedNotes),
      emptyFolders: cap(emptyDirs),
      invalidCanvases: cap(invalidCanvases),
      secretHits: cap(secretHits),
      ...(limit !== null ? { truncatedToLimit: limit } : {}),
    };

console.log(JSON.stringify(report, null, 2));
const hasCritical =
  secretHits.length > 0 ||
  brokenLinks.length > 0 ||
  missingNavPaths.length > 0 ||
  invalidCanvases.length > 0 ||
  malformedFrontmatter.length > 0;
process.exit(hasCritical ? 1 : 0);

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
  else if (a === "--limit" && i + 1 < rawArgs.length) limit = Math.max(0, Number.parseInt(rawArgs[++i], 10) || 0);
  else if (!a.startsWith("-")) vaultArg = a;
}
const vaultRoot = path.resolve(vaultArg);
if (!fs.existsSync(vaultRoot) || !fs.statSync(vaultRoot).isDirectory()) {
  console.error(`Vault directory does not exist or is not a directory: ${vaultRoot}`);
  process.exit(1);
}
const isInsideVault = (candidate) => {
  const rel = path.relative(vaultRoot, path.resolve(candidate));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};
const SKIP_DIRS = new Set([".git", ".obsidian", "node_modules"]);
const SECRET_RE = /(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/;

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
  return md.replace(/```[\s\S]*?```/g, "").replace(/`[^`\r\n]*`/g, "");
}

function checkFrontmatter(text) {
  if (!text.startsWith("---\n") && !text.startsWith("---\r\n")) return null;
  const end = text.match(/^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)/);
  if (!end) return "Unclosed YAML frontmatter delimiter (---).";
  if (end[1] && /^\t/m.test(end[1])) return "Tab indentation inside YAML frontmatter.";
  return null;
}

const { files, emptyDirs } = walk(vaultRoot);
const mdFiles = files.filter((f) => f.endsWith(".md"));
const canvasFiles = files.filter((f) => f.endsWith(".canvas"));

const byRel = new Map();
const byBase = new Map();
const inbound = new Map();
for (const f of mdFiles) {
  const noExt = f.slice(0, -3).toLowerCase();
  const base = path.posix.basename(noExt);
  byRel.set(noExt, f);
  if (!byBase.has(base)) byBase.set(base, []);
  byBase.get(base).push(f);
  inbound.set(f, 0);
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
    const norm = targetRaw.replace(/\\/g, "/").replace(/\.md$/i, "").toLowerCase();
    const resolved = byRel.get(norm) || (!norm.includes("/") ? (byBase.get(norm) || [])[0] : null);
    if (!resolved) {
      brokenLinks.push({ file: rel, link: m[0] });
    } else if (resolved !== rel) {
      inbound.set(resolved, (inbound.get(resolved) || 0) + 1);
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
      if (!n.id || nodeIds.has(n.id)) issues.push(`Duplicate or missing node id: ${n.id}`);
      nodeIds.add(n.id);
      if (n.type === "file" && n.file) {
        const nodeFile = path.resolve(vaultRoot, n.file);
        if (!isInsideVault(nodeFile) || !fs.existsSync(nodeFile)) {
          issues.push(`Missing or out-of-vault file referenced by node ${n.id}: ${n.file}`);
        }
      }
    }
    const edgeIds = new Set();
    for (const e of edges) {
      if (!e.id || edgeIds.has(e.id)) issues.push(`Duplicate or missing edge id: ${e.id}`);
      edgeIds.add(e.id);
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
const hasCritical = secretHits.length > 0 || brokenLinks.length > 0 || invalidCanvases.length > 0 || malformedFrontmatter.length > 0;
process.exit(hasCritical ? 1 : 0);

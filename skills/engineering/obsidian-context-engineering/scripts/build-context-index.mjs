#!/usr/bin/env node
// Self-contained zero-dependency Obsidian Context Index & zero-scan query tool.
// Usage:
//   node build-context-index.mjs [vault-path] [--query "<terms>"] [--limit <n>] [--markdown] [--include-archive]
import fs from "node:fs";
import path from "node:path";

const rawArgs = process.argv.slice(2);
let vaultArg = ".";
let query = null;
let limit = null;
let markdownOut = false;
let includeArchive = false;

for (let i = 0; i < rawArgs.length; i++) {
  const a = rawArgs[i];
  if (a === "--query") {
    if (i + 1 >= rawArgs.length) {
      console.error("Missing value for --query.");
      process.exit(1);
    }
    query = rawArgs[++i];
  } else if (a === "--limit") {
    if (i + 1 >= rawArgs.length || !/^\d+$/.test(rawArgs[i + 1])) {
      console.error("Invalid or missing integer value for --limit.");
      process.exit(1);
    }
    limit = Number.parseInt(rawArgs[++i], 10);
  } else if (a === "--markdown") {
    markdownOut = true;
  } else if (a === "--include-archive") {
    includeArchive = true;
  } else if (a === "--help" || a === "-h") {
    console.log('Usage: node build-context-index.mjs [vault-path] [--query "<terms>"] [--limit <n>] [--markdown] [--include-archive]');
    process.exit(0);
  } else if (!a.startsWith("-")) {
    vaultArg = a;
  } else {
    console.error(`Unknown argument: ${a}`);
    process.exit(1);
  }
}

const vaultRoot = path.resolve(vaultArg);
if (!fs.existsSync(vaultRoot) || !fs.statSync(vaultRoot).isDirectory()) {
  console.error(`Vault directory does not exist or is not a directory: ${vaultRoot}`);
  process.exit(1);
}

const SKIP_DIRS = new Set([".git", ".obsidian", "node_modules"]);

function listMdFiles(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || e.isSymbolicLink()) continue;
    if (!includeArchive && /(?:^|[\s_-])archive$/i.test(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listMdFiles(full, base));
    else if (e.isFile() && e.name.endsWith(".md")) out.push(path.relative(base, full).replace(/\\/g, "/"));
  }
  return out.sort();
}

function parseQuickFrontmatter(raw) {
  const meta = { title: null, type: null, status: null, updated: null, summary: null, tags: [], depends_on: [] };
  const match = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  const body = match ? raw.slice(match[0].length) : raw;
  if (!match) return { meta, body };

  const lines = match[1].split(/\r?\n/);
  let currentListKey = null;
  for (const line of lines) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/i);
    if (kv) {
      const key = kv[1].toLowerCase();
      const val = kv[2].trim().replace(/^["']|["']$/g, "");
      currentListKey = null;
      if (key === "title" && val) meta.title = val;
      else if (key === "type" && val) meta.type = val;
      else if (key === "status" && val) meta.status = val;
      else if ((key === "updated" || key === "date") && val) meta.updated = val;
      else if ((key === "summary" || key === "description") && val) meta.summary = val;
      else if (key === "tags" || key === "depends_on") {
        currentListKey = key;
        if (val && val !== "[]") {
          const items = val.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
          meta[key].push(...items);
        }
      }
      continue;
    }
    if (currentListKey && /^\s*-\s+/.test(line)) {
      const item = line.replace(/^\s*-\s+/, "").trim().replace(/^["']|["']$/g, "");
      if (item) meta[currentListKey].push(item);
    }
  }
  return { meta, body };
}

function extractFallbackSummary(body) {
  const stripped = body.replace(/(`{3,}|~{3,})[\s\S]*?\1/g, "");
  for (const rawLine of stripped.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("|") || line.startsWith(">") || line.startsWith("<!--") || line === "---") continue;
    const clean = line.replace(/^[-*]\s+/, "").replace(/\*\*|__/g, "").replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, a) => a || t).trim();
    if (clean.length >= 12) return clean.length > 140 ? `${clean.slice(0, 137)}...` : clean;
  }
  return "";
}

function extractHeadings(body) {
  const stripped = body.replace(/(`{3,}|~{3,})[\s\S]*?\1/g, "");
  const out = [];
  for (const line of stripped.split(/\r?\n/)) {
    const m = line.match(/^#{1,3}\s+(.+)$/);
    if (m) out.push(m[1].trim());
  }
  return out.slice(0, 10);
}

const mdFiles = listMdFiles(vaultRoot);
const entries = mdFiles.map((rel) => {
  const raw = fs.readFileSync(path.join(vaultRoot, rel), "utf8").replace(/^\uFEFF/, "");
  const lines = raw.split(/\r?\n/).length;
  const { meta, body } = parseQuickFrontmatter(raw);
  const title = meta.title || path.posix.basename(rel, ".md");
  const summary = meta.summary || extractFallbackSummary(body);
  const headings = extractHeadings(body);
  return {
    file: rel,
    title,
    type: meta.type || "note",
    status: meta.status || "active",
    updated: meta.updated || null,
    lines,
    summary,
    tags: meta.tags,
    depends_on: meta.depends_on,
    headings,
  };
});

let results = entries;
if (query !== null) {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9_-]+/)
    .filter((t) => t.length >= 2);

  results = entries
    .map((e) => {
      let score = 0;
      const titleL = e.title.toLowerCase();
      const fileL = e.file.toLowerCase();
      const sumL = e.summary.toLowerCase();
      const tagsL = e.tags.join(" ").toLowerCase();
      const headsL = e.headings.join(" ").toLowerCase();
      const depsL = e.depends_on.join(" ").toLowerCase();
      for (const t of terms) {
        if (titleL.includes(t)) score += 6;
        if (fileL.includes(t)) score += 4;
        if (tagsL.includes(t)) score += 5;
        if (sumL.includes(t)) score += 3;
        if (headsL.includes(t)) score += 2;
        if (depsL.includes(t)) score += 1;
      }
      if (e.status === "superseded" || e.status === "archived") score = Math.max(0, score - 2);
      return { ...e, score };
    })
    .filter((e) => e.score > 0)
    .sort((a, b) => b.score - a.score || a.file.localeCompare(b.file));
}

const effectiveLimit = limit !== null ? limit : query !== null ? 8 : null;
const capped = effectiveLimit !== null ? results.slice(0, effectiveLimit) : results;

if (markdownOut) {
  const esc = (s) => String(s || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
  const rows = capped.map(
    (e) => `| \`${e.file}\` | ${esc(e.type)} | ${esc(e.status)} | ${e.lines} | ${esc(e.summary)} |`
  );
  console.log(
    [
      "# Context Index (Auto-Generated)",
      "",
      `> ${capped.length} of ${entries.length} active notes indexed${query ? ` for query "${query}"` : ""}.`,
      "",
      "| Path | Type | Status | Lines | 1-Line Summary |",
      "|---|---|---|---|---|",
      ...rows,
    ].join("\n")
  );
  process.exit(0);
}

const slimNotes = capped.map(({ headings, ...rest }) => rest);
const payload = {
  vaultRoot,
  totalActiveNotes: entries.length,
  ...(query !== null ? { query, matchedCount: results.length } : {}),
  returnedCount: slimNotes.length,
  notes: slimNotes,
};
console.log(JSON.stringify(payload, null, 2));

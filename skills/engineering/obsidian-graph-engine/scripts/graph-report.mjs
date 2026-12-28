#!/usr/bin/env node
// Self-contained zero-dependency Obsidian graph & dependency analyzer.
// Usage: node graph-report.mjs [vault-path] [--summary] [--limit <n>]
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
const SKIP_DIRS = new Set([".git", ".obsidian", "node_modules"]);
const RELATION_KEYS = ["related", "depends_on", "implements", "part_of", "decided_by", "supersedes"];

function listFiles(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(full, base));
    else if (e.isFile()) out.push(path.relative(base, full).replace(/\\/g, "/"));
  }
  return out.sort();
}

function stripCode(md) {
  return md
    .replace(/(`{3,}|~{3,})[\s\S]*?\1/g, "")
    .replace(/`[^`\r\n]*`/g, "");
}

function extractTypedRelations(raw) {
  const rels = {};
  const match = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) return rels;
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  for (const line of lines) {
    const keyMatch = line.match(/^([a-z_]+):\s*(.*)$/);
    if (keyMatch && RELATION_KEYS.includes(keyMatch[1])) {
      currentKey = keyMatch[1];
      const rest = keyMatch[2].trim();
      const inline = [...rest.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].split("|")[0].replace(/\\$/, "").split("#")[0].trim());
      if (inline.length > 0) rels[currentKey] = inline;
      continue;
    }
    if (currentKey && /^\s*-\s+/.test(line)) {
      const m = line.match(/\[\[([^\]]+)\]\]/);
      if (m) {
        if (!rels[currentKey]) rels[currentKey] = [];
        rels[currentKey].push(m[1].split("|")[0].replace(/\\$/, "").split("#")[0].trim());
      }
      continue;
    }
    if (line.trim() !== "" && !/^\s*-\s+/.test(line)) currentKey = null;
  }
  return rels;
}

const files = listFiles(vaultRoot);
const mdFiles = files.filter((f) => f.endsWith(".md"));
const byRel = new Map();
const byBase = new Map();
for (const f of mdFiles) {
  const norm = f.slice(0, -3).toLowerCase();
  const base = path.posix.basename(norm);
  byRel.set(norm, f);
  if (!byBase.has(base)) byBase.set(base, []);
  byBase.get(base).push(f);
}

function resolve(target) {
  const norm = target.replace(/\\/g, "/").replace(/\.md$/i, "").toLowerCase();
  if (byRel.has(norm)) return byRel.get(norm);
  if (!norm.includes("/")) return (byBase.get(norm) || [])[0] || null;
  const suffix = `/${norm}`;
  for (const [k, v] of byRel.entries()) {
    if (k.endsWith(suffix)) return v;
  }
  return null;
}

const inbound = new Map(mdFiles.map((f) => [f, new Set()]));
const outbound = new Map(mdFiles.map((f) => [f, new Set()]));
const typedRelations = {};
const reverseDependencies = {};
const reverseRelations = {};
let edgeCount = 0;

for (const rel of mdFiles) {
  const raw = fs.readFileSync(path.join(vaultRoot, rel), "utf8").replace(/^\uFEFF/, "");
  const typed = extractTypedRelations(raw);
  if (Object.keys(typed).length > 0) {
    typedRelations[rel] = typed;
    for (const [relType, targets] of Object.entries(typed)) {
      for (const targetName of targets) {
        const target = resolve(targetName);
        if (!target) continue;
        if (relType === "depends_on") {
          if (!reverseDependencies[target]) reverseDependencies[target] = [];
          if (!reverseDependencies[target].includes(rel)) reverseDependencies[target].push(rel);
        }
        if (relType !== "related") {
          if (!reverseRelations[target]) reverseRelations[target] = {};
          if (!reverseRelations[target][relType]) reverseRelations[target][relType] = [];
          if (!reverseRelations[target][relType].includes(rel)) reverseRelations[target][relType].push(rel);
        }
      }
    }
  }

  const cleaned = stripCode(raw);
  const re = /\[\[([^\]]+)\]\]/g;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    const targetName = m[1].split("|")[0].replace(/\\$/, "").split("#")[0].trim();
    const target = targetName ? resolve(targetName) : null;
    if (target && target !== rel) {
      if (!outbound.get(rel).has(target)) {
        outbound.get(rel).add(target);
        inbound.get(target).add(rel);
        edgeCount++;
      }
    }
  }
}

const degreeList = mdFiles
  .map((f) => ({
    file: f,
    inbound: inbound.get(f).size,
    outbound: outbound.get(f).size,
    totalDegree: inbound.get(f).size + outbound.get(f).size,
  }))
  .sort((a, b) => b.totalDegree - a.totalDegree);

const orphans = mdFiles.filter((f) => inbound.get(f).size === 0 && path.posix.basename(f).toLowerCase() !== "home.md");
const deadEnds = mdFiles.filter((f) => outbound.get(f).size === 0);

const cap = (arr) => (limit === null ? arr : arr.slice(0, limit));
const capObj = (obj) => (limit === null ? obj : Object.fromEntries(Object.entries(obj).slice(0, limit)));
const output = summaryOnly
  ? {
      vaultRoot,
      nodeCount: mdFiles.length,
      edgeCount,
      counts: {
        orphans: orphans.length,
        deadEnds: deadEnds.length,
        typedRelationSources: Object.keys(typedRelations).length,
        reverseDependencyTargets: Object.keys(reverseDependencies).length,
        reverseRelationTargets: Object.keys(reverseRelations).length,
      },
      topHubs: degreeList.slice(0, limit === null ? 5 : limit),
    }
  : {
      vaultRoot,
      nodeCount: mdFiles.length,
      edgeCount,
      topHubs: degreeList.slice(0, limit === null ? 10 : limit),
      orphans: cap(orphans),
      deadEnds: cap(deadEnds),
      typedRelations: capObj(typedRelations),
      reverseDependencies: capObj(reverseDependencies),
      reverseRelations: capObj(reverseRelations),
      ...(limit !== null ? { truncatedToLimit: limit } : {}),
    };

console.log(JSON.stringify(output, null, 2));

#!/usr/bin/env node
// Self-contained zero-dependency manifest & supply-chain hygiene scanner.
// Usage: node scan-deps.mjs [target-dir] [--summary]
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
let targetArg = ".";
let summaryOnly = false;
for (const a of args) {
  if (a === "--summary") summaryOnly = true;
  else if (a === "--help" || a === "-h") {
    console.log("Usage: node scan-deps.mjs [target-dir] [--summary]");
    process.exit(0);
  } else if (!a.startsWith("-")) targetArg = a;
  else {
    console.error(`Unknown argument: ${a}`);
    process.exit(1);
  }
}

const root = path.resolve(targetArg);
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`Target directory does not exist: ${root}`);
  process.exit(1);
}

const SKIP = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"]);
const manifests = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.isSymbolicLink()) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.isFile() && e.name === "package.json") manifests.push(full);
  }
}
walk(root);
manifests.sort();

const LOCKFILES = ["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lockb", "bun.lock"];
const findings = [];

for (const manifestPath of manifests) {
  const rel = path.relative(root, manifestPath).replace(/\\/g, "/");
  const dir = path.dirname(manifestPath);
  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(manifestPath, "utf8").replace(/^\uFEFF/, ""));
  } catch (err) {
    findings.push({ severity: "P1", file: rel, rule: "invalid-json", message: err.message });
    continue;
  }

  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}), ...(pkg.optionalDependencies || {}) };
  if (Object.keys(allDeps).length > 0) {
    const hasLocalLock = LOCKFILES.some((l) => fs.existsSync(path.join(dir, l)));
    const hasRootLock = LOCKFILES.some((l) => fs.existsSync(path.join(root, l)));
    if (!hasLocalLock && !hasRootLock) {
      findings.push({ severity: "P1", file: rel, rule: "missing-lockfile", message: "Dependencies declared with no lockfile found at package or root level." });
    }
  }

  const SEMVER_OR_LOCAL_RE = /^(?:[\^~>=<]*\d+\.\d+\.\d+(?:[-+][^\s]+)?|[\^~]?\d+(?:\.\d+)?(?:\.x)?|workspace:|catalog:|npm:|file:|link:)/i;
  for (const [dep, spec] of Object.entries(allDeps)) {
    const s = String(spec).trim();
    if (s === "*" || s === "latest" || s === "next" || s === "canary") {
      findings.push({ severity: "P1", file: rel, rule: "floating-version", message: `Unpinned dependency "${dep}": "${s}".` });
    } else if (/^https?:\/\//i.test(s)) {
      findings.push({ severity: "P0", file: rel, rule: "unpinned-remote-url", message: `Remote URL dependency "${dep}" bypasses registry integrity: "${s}".` });
    } else if (/^(?:git:\/\/|git\+|github:|gitlab:|bitbucket:)/i.test(s) && !s.includes("#")) {
      findings.push({ severity: "P0", file: rel, rule: "unpinned-remote-dep", message: `Remote dependency "${dep}" has no pinned commit/tag: "${s}".` });
    } else if (/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/i.test(s)) {
      findings.push({ severity: "P0", file: rel, rule: "unpinned-remote-shorthand", message: `GitHub shorthand dependency "${dep}" has no pinned commit/tag: "${s}".` });
    } else if (!SEMVER_OR_LOCAL_RE.test(s) && !s.includes("#")) {
      findings.push({ severity: "P1", file: rel, rule: "non-semver-specifier", message: `Non-semver dependency specifier "${dep}": "${s}".` });
    }
  }

  const scripts = pkg.scripts || {};
  for (const hook of ["preinstall", "install", "postinstall"]) {
    if (typeof scripts[hook] === "string" && scripts[hook].trim()) {
      findings.push({ severity: "P1", file: rel, rule: "install-lifecycle-script", message: `Lifecycle script "${hook}" runs automatically on install: review carefully.` });
    }
  }
}

const p0 = findings.filter((f) => f.severity === "P0").length;
const p1 = findings.filter((f) => f.severity === "P1").length;
const out = summaryOnly
  ? { targetRoot: root, manifestsScanned: manifests.length, counts: { p0, p1, total: findings.length } }
  : { targetRoot: root, manifestsScanned: manifests.length, counts: { p0, p1, total: findings.length }, findings };

console.log(JSON.stringify(out, null, 2));
process.exit(p0 > 0 ? 1 : 0);

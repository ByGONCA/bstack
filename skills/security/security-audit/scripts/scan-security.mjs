#!/usr/bin/env node
// Self-contained zero-dependency security scanner for hardcoded secrets and high-risk sinks.
// Note: Regex scanning catches common patterns only — 0 hits never proves code is secure.
// Usage: node scan-security.mjs [target-path] [--summary] [--limit <n>]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SELF_PATH = path.resolve(fileURLToPath(import.meta.url));
const rawArgs = process.argv.slice(2);
let targetArg = ".";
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
  } else if (a === "--help" || a === "-h") {
    console.log("Usage: node scan-security.mjs [target-path] [--summary] [--limit <n>]");
    process.exit(0);
  } else if (!a.startsWith("-")) {
    targetArg = a;
  } else {
    console.error(`Unknown argument: ${a}`);
    process.exit(1);
  }
}

const targetRoot = path.resolve(targetArg);
if (!fs.existsSync(targetRoot)) {
  console.error(`Target path does not exist: ${targetRoot}`);
  process.exit(1);
}

const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage", ".turbo", ".venv", "__pycache__"]);
const BINARY_EXTS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".pdf", ".zip", ".gz", ".tar", ".woff", ".woff2", ".ttf", ".exe", ".dll", ".so", ".dylib", ".mp4", ".mp3"]);
const CODE_EXTS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".rb", ".go", ".php", ".java", ".cs", ".sql", ".sh", ".ps1"]);
const IGNORE_MARKER = "bstack-security-ignore";

const SECRET_RULES = [
  { id: "anthropic-key", re: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/ },
  { id: "openai-key", re: /\bsk-(?!ant-)(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b/ },
  { id: "google-api-key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { id: "stripe-live-key", re: /\bsk_live_[A-Za-z0-9]{16,}\b/ },
  { id: "github-token", re: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/ },
  { id: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: "slack-token", re: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { id: "private-key-header", re: /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/ },
];

const LINE_SINK_RULES = [
  { id: "dynamic-eval", severity: "P1", re: /\b(?:eval|new\s+Function)\s*\(/ },
  { id: "html-injection-sink", severity: "P1", re: /\bdangerouslySetInnerHTML\b|\.(?:innerHTML|outerHTML)\s*=/ },
  { id: "shell-exec-interpolation", severity: "P0", re: /\b(?:exec|execSync)\s*\(\s*`[^`]*\$\{/ },
  { id: "tls-verify-disabled", severity: "P1", re: /\brejectUnauthorized\s*:\s*false\b/ },
  { id: "sql-concatenation", severity: "P0", re: /["'][^"'\r\n]*\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^"'\r\n]*["']\s*\+\s*[A-Za-z_$]/i },
];

const MULTILINE_SINK_RULES = [
  {
    id: "sql-template-interpolation",
    severity: "P0",
    re: /`[^`]{0,800}?\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^`]{0,800}?\$\{[^}]+\}[^`]*`/gi,
  },
  {
    id: "sql-python-fstring",
    severity: "P0",
    exts: new Set([".py"]),
    re: /\bf(?:r|rf)?("""|'''|"|')[\s\S]{0,800}?\b(?:SELECT|INSERT|UPDATE|DELETE)\b[\s\S]{0,800}?\{[^}]+\}[\s\S]{0,400}?\1/gi,
  },
];

function isGitIgnored(filePath, cwd) {
  try {
    execFileSync("git", ["check-ignore", "-q", filePath], { cwd, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function isInsideGitRepo(dir) {
  try {
    execFileSync("git", ["rev-parse", "--is-inside-work-tree"], { cwd: dir, stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function lineOfIndex(text, idx) {
  let line = 1;
  for (let i = 0; i < idx && i < text.length; i++) {
    if (text[i] === "\n") line++;
  }
  return line;
}

function collectFiles(entryPath, base) {
  const stat = fs.lstatSync(entryPath);
  if (stat.isSymbolicLink()) return [];
  if (stat.isFile()) return [path.relative(base, entryPath).replace(/\\/g, "/") || path.basename(entryPath)];
  if (!stat.isDirectory()) return [];
  const results = [];
  for (const e of fs.readdirSync(entryPath, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || e.isSymbolicLink()) continue;
    const full = path.join(entryPath, e.name);
    if (e.isDirectory()) results.push(...collectFiles(full, base));
    else if (e.isFile()) results.push(path.relative(base, full).replace(/\\/g, "/"));
  }
  return results.sort();
}

const baseDir = fs.statSync(targetRoot).isDirectory() ? targetRoot : path.dirname(targetRoot);
const inGitRepo = isInsideGitRepo(baseDir);
const files = collectFiles(targetRoot, baseDir);

const secretHits = [];
const sinkHits = [];
const envFiles = [];
let filesScanned = 0;

for (const rel of files) {
  const full = path.join(baseDir, rel);
  if (path.resolve(full) === SELF_PATH) continue;

  const baseName = path.posix.basename(rel).toLowerCase();
  const isEnvFile =
    /^\.env(?:\.|$)/.test(baseName) &&
    !baseName.endsWith(".example") &&
    !baseName.endsWith(".sample") &&
    !baseName.endsWith(".template");
  if (isEnvFile) {
    if (!inGitRepo || !isGitIgnored(full, baseDir)) {
      envFiles.push(rel);
    }
  }

  const ext = path.posix.extname(baseName);
  if (BINARY_EXTS.has(ext)) continue;

  let raw;
  try {
    const stat = fs.statSync(full);
    if (stat.size > 2 * 1024 * 1024) continue;
    raw = fs.readFileSync(full, "utf8");
  } catch {
    continue;
  }
  filesScanned++;

  const lines = raw.split(/\r?\n/);
  const scanSinks = CODE_EXTS.has(ext);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes(IGNORE_MARKER)) continue;
    for (const rule of SECRET_RULES) {
      if (rule.re.test(line)) {
        secretHits.push({ file: rel, line: i + 1, rule: rule.id, value: "[REDACTED]" });
      }
    }
    if (scanSinks) {
      for (const rule of LINE_SINK_RULES) {
        if (rule.re.test(line)) {
          sinkHits.push({ file: rel, line: i + 1, severity: rule.severity, rule: rule.id });
        }
      }
    }
  }

  if (scanSinks) {
    for (const rule of MULTILINE_SINK_RULES) {
      if (rule.exts && !rule.exts.has(ext)) continue;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(raw)) !== null) {
        const ln = lineOfIndex(raw, m.index);
        if ((lines[ln - 1] || "").includes(IGNORE_MARKER)) continue;
        sinkHits.push({ file: rel, line: ln, severity: rule.severity, rule: rule.id });
      }
    }
  }
}

const cap = (arr) => (limit === null ? arr : arr.slice(0, limit));
const report = summaryOnly
  ? {
      targetRoot,
      filesScanned,
      counts: {
        secretHits: secretHits.length,
        envFiles: envFiles.length,
        sinkHits: sinkHits.length,
        p0Sinks: sinkHits.filter((s) => s.severity === "P0").length,
        p1Sinks: sinkHits.filter((s) => s.severity === "P1").length,
      },
    }
  : {
      targetRoot,
      filesScanned,
      secretHits: cap(secretHits),
      envFiles: cap(envFiles),
      sinkHits: cap(sinkHits),
      ...(limit !== null ? { truncatedToLimit: limit } : {}),
    };

console.log(JSON.stringify(report, null, 2));
const hasCritical = secretHits.length > 0 || envFiles.length > 0 || sinkHits.some((s) => s.severity === "P0");
process.exit(hasCritical ? 1 : 0);

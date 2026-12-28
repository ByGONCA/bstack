#!/usr/bin/env node
// Self-contained zero-dependency linter for subagent briefs and blueprints.
// Usage: node lint-brief.mjs <brief-file.md> [--json]
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
let targetFile = null;
let jsonOut = false;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--json") jsonOut = true;
  else if (a === "--help" || a === "-h") {
    console.log("Usage: node lint-brief.mjs <brief-file.md> [--json]");
    process.exit(0);
  } else if (!a.startsWith("-")) {
    targetFile = a;
  } else {
    console.error(`Unknown argument: ${a}`);
    process.exit(1);
  }
}

if (!targetFile) {
  console.error("Missing required argument: <brief-file.md>");
  process.exit(1);
}

const fullPath = path.resolve(targetFile);
if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
  console.error(`Brief file does not exist or is not a file: ${fullPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(fullPath, "utf8").replace(/^\uFEFF/, "");
const lines = raw.split(/\r?\n/);

const SECRET_RE = /(sk-(?:ant-|proj-|svcacct-)?[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----)/;
const VENDOR_SLUG_RE = /\b(?:claude-(?:3|sonnet|opus|haiku)-[a-z0-9.-]+|gpt-[45][a-z0-9.-]*|o[134]-(?:mini|preview|pro)|gemini-[123](?:\.[05])?-(?:pro|flash)[a-z0-9.-]*)\b/i;

const findings = [];

// P0: Secret hygiene
for (let i = 0; i < lines.length; i++) {
  if (SECRET_RE.test(lines[i])) {
    findings.push({ severity: "P0", rule: "no-inline-secrets", line: i + 1, message: "Potential secret detected in brief/blueprint ([REDACTED])." });
  }
}

// P0: Explicit write/read-only scope fence
const hasScopeFence = /(?:allowed to write|write scope|read-only|read only|do not edit|in scope)/i.test(raw);
if (!hasScopeFence) {
  findings.push({ severity: "P0", rule: "missing-scope-fence", line: 1, message: "Missing explicit write scope or read-only boundary (risk of unintended edits or worker collisions)." });
}

// P1: Goal / Done predicate
const hasGoal = /(?:^#+\s*.*(?:goal|mission|objective)|done when:|done predicate)/im.test(raw);
if (!hasGoal) {
  findings.push({ severity: "P1", rule: "missing-goal-or-done", line: 1, message: "Missing explicit Goal or Done Predicate section." });
}

// P1: Verification requirement
const hasVerification = /(?:verif|run:|test|command|evidence|file:line)/i.test(raw);
if (!hasVerification) {
  findings.push({ severity: "P1", rule: "missing-verification", line: 1, message: "Missing objective verification command or evidence rule." });
}

// P1: Structured return / escalation contract
const hasReturnContract = /\b(?:PASS|ISSUES|BLOCKED)\b/.test(raw) || /(?:return format|output contract)/i.test(raw);
if (!hasReturnContract) {
  findings.push({ severity: "P1", rule: "missing-return-contract", line: 1, message: "Missing structured return / escalation contract (PASS | ISSUES | BLOCKED)." });
}

// P2: Hardcoded vendor model slugs
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(VENDOR_SLUG_RE);
  if (m) {
    findings.push({ severity: "P2", rule: "hardcoded-model-slug", line: i + 1, message: `Hardcoded vendor model slug "${m[0]}"; prefer neutral capability tiers (light/standard/heavy/diverse-panel).` });
  }
}

// P2: Oversized pasted code blocks (>40 lines)
let inFence = false;
let fenceStart = 0;
let fenceLen = 0;
for (let i = 0; i < lines.length; i++) {
  if (/^\s*```/.test(lines[i])) {
    if (!inFence) {
      inFence = true;
      fenceStart = i + 1;
      fenceLen = 0;
    } else {
      if (fenceLen > 40) {
        findings.push({ severity: "P2", rule: "oversized-pasted-block", line: fenceStart, message: `Pasted code block is ${fenceLen} lines (>40); pass file:line pointers instead of pasting source.` });
      }
      inFence = false;
    }
  } else if (inFence) {
    fenceLen++;
  }
}

const p0 = findings.filter((f) => f.severity === "P0").length;
const p1 = findings.filter((f) => f.severity === "P1").length;
const p2 = findings.filter((f) => f.severity === "P2").length;
const verdict = p0 > 0 ? "UNSAFE" : p1 > 0 ? "NEEDS FIXES" : "READY";

const report = {
  file: fullPath,
  lines: lines.length,
  verdict,
  counts: { p0, p1, p2 },
  findings,
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Brief lint verdict: ${verdict} (${path.basename(fullPath)}, ${lines.length} lines, P0=${p0}, P1=${p1}, P2=${p2})`);
  for (const f of findings) {
    console.log(`  [${f.severity}] line ${f.line} (${f.rule}): ${f.message}`);
  }
}

process.exit(p0 > 0 || p1 > 0 ? 1 : 0);

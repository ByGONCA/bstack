#!/usr/bin/env node
// Self-contained zero-dependency structural linter for subagent briefs and blueprints.
// Note: Structural check only — does not replace human review or runtime sandboxing.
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

const SECRET_RE = /(sk-(?:ant-|proj-|svcacct-)?[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|sk_live_[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|xox[baprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----)/;
const VENDOR_SLUG_RE = /\b(?:claude-(?:3|sonnet|opus|haiku)-[a-z0-9.-]+|gpt-[45][a-z0-9.-]*|o[134]-(?:mini|preview|pro)|gemini-[123](?:\.[05])?-(?:pro|flash)[a-z0-9.-]*)\b/i;
const DESTRUCTIVE_RE = /\b(?:delete\s+(?:prod|production)|drop\s+(?:database|table)|truncate\s+table|rm\s+-rf|force[- ]push)\b/i;

function hasHeadingWithContent(pattern) {
  for (let i = 0; i < lines.length; i++) {
    if (/^#{1,4}\s+/.test(lines[i]) && pattern.test(lines[i])) {
      for (let j = i + 1; j < lines.length; j++) {
        if (/^#{1,4}\s+/.test(lines[j])) break;
        if (lines[j].trim() !== "" && !lines[j].trim().startsWith("```") && !lines[j].trim().startsWith("<!--")) {
          return true;
        }
      }
    }
  }
  return false;
}

const findings = [];

// P0: Secret hygiene
for (let i = 0; i < lines.length; i++) {
  if (SECRET_RE.test(lines[i])) {
    findings.push({ severity: "P0", rule: "no-inline-secrets", line: i + 1, message: "Potential secret detected in brief/blueprint ([REDACTED])." });
  }
}

// P0: Unguarded destructive instructions
const hasApprovalGate = /(?:approval|confirm|pause before|do not delete|never delete)/i.test(raw);
for (let i = 0; i < lines.length; i++) {
  if (DESTRUCTIVE_RE.test(lines[i]) && !hasApprovalGate) {
    findings.push({ severity: "P0", rule: "unguarded-destructive-action", line: i + 1, message: "Destructive action mentioned without an explicit human approval gate." });
  }
}

// P0: Explicit write/read-only scope section (must be a real section, not negated prose like "NOT read-only")
const hasScopeSection = hasHeadingWithContent(/(?:scope|isolation|boundaries)/i);
const hasPositiveScopeRule =
  /(?:\*{0,2}allowed to write\*{0,2}:|\*{0,2}write scope\*{0,2}:|\bdo not touch\b)/i.test(raw) ||
  (/(?<!\bnot\s)(?<!\bno\s)\bread[- ]only\b/i.test(raw) && !/\bnot\s+read[- ]only\b/i.test(raw));
if (!hasScopeSection || !hasPositiveScopeRule) {
  findings.push({ severity: "P0", rule: "missing-scope-fence", line: 1, message: "Missing structured Scope/Isolation section with an explicit write scope or read-only fence." });
}

// P1: Goal / Done predicate section
if (!hasHeadingWithContent(/(?:goal|mission|objective)/i)) {
  findings.push({ severity: "P1", rule: "missing-goal-or-done", line: 1, message: "Missing structured Goal/Objective heading with content." });
}

// P1: Verification section
if (!hasHeadingWithContent(/(?:verif|done predicate|done)/i)) {
  findings.push({ severity: "P1", rule: "missing-verification", line: 1, message: "Missing structured Verification / Done Predicate section." });
}

// P1: Structured return / escalation contract
const hasReturnSection = hasHeadingWithContent(/(?:return|report|output)/i);
const hasStatusEnum = /\b(?:PASS|ISSUES|BLOCKED)\b/.test(raw);
if (!hasReturnSection || !hasStatusEnum) {
  findings.push({ severity: "P1", rule: "missing-return-contract", line: 1, message: "Missing structured Return/Report section with PASS | ISSUES | BLOCKED status contract." });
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
  structuralLintOnly: true,
  lines: lines.length,
  verdict,
  counts: { p0, p1, p2 },
  findings,
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Brief structural lint verdict: ${verdict} (${path.basename(fullPath)}, ${lines.length} lines, P0=${p0}, P1=${p1}, P2=${p2})`);
  for (const f of findings) {
    console.log(`  [${f.severity}] line ${f.line} (${f.rule}): ${f.message}`);
  }
}

process.exit(p0 > 0 || p1 > 0 ? 1 : 0);

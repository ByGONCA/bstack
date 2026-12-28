#!/usr/bin/env node
// Bstack local opt-in telemetry recorder & report aggregator (zero network calls).
// Usage:
//   node scripts/telemetry/telemetry.mjs record --skill <name> --tier <tier> --outcome <pass|fail|blocked|skipped> [--tokens <n>] [--force]
//   node scripts/telemetry/telemetry.mjs report [--json]
//   node scripts/telemetry/telemetry.mjs clear
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_REPO_ROOT, loadConfig } from "../lib/config.mjs";

const VALID_OUTCOMES = new Set(["pass", "fail", "blocked", "skipped"]);
const VALID_TIERS = new Set(["direct", "script", "light", "standard", "heavy", "diverse-panel"]);

export function resolveTelemetryPath(repoRoot = DEFAULT_REPO_ROOT, overridePath = null) {
  if (overridePath) return path.resolve(overridePath);
  const config = loadConfig(repoRoot);
  const rel = config.bstack?.telemetry_log_path || ".bstack/telemetry.jsonl";
  const rootAbs = path.resolve(repoRoot);
  const target = path.resolve(rootAbs, rel);
  const relative = path.relative(rootAbs, target);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error(`Configured telemetry_log_path "${rel}" escapes repository root.`);
  }
  return target;
}

export function isTelemetryEnabled(repoRoot = DEFAULT_REPO_ROOT, force = false) {
  if (force || process.env.BSTACK_TELEMETRY === "1") return true;
  const config = loadConfig(repoRoot);
  return config.bstack?.telemetry_enabled === true;
}

export function recordEvent({
  repoRoot = DEFAULT_REPO_ROOT,
  skill,
  tier = "standard",
  outcome = "pass",
  estTokens = 0,
  version = null,
  force = false,
  logPath = null,
} = {}) {
  if (!isTelemetryEnabled(repoRoot, force)) {
    return { recorded: false, reason: "telemetry_disabled" };
  }
  if (!skill || typeof skill !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(skill)) {
    throw new Error(`Invalid skill name "${skill}"`);
  }
  if (!VALID_TIERS.has(tier)) {
    throw new Error(`Invalid tier "${tier}". Expected one of: ${[...VALID_TIERS].join(", ")}`);
  }
  if (!VALID_OUTCOMES.has(outcome)) {
    throw new Error(`Invalid outcome "${outcome}". Expected one of: ${[...VALID_OUTCOMES].join(", ")}`);
  }
  const tokens = Number.isFinite(Number(estTokens)) && Number(estTokens) >= 0 ? Math.round(Number(estTokens)) : 0;
  const config = loadConfig(repoRoot);
  const event = {
    ts: new Date().toISOString(),
    version: version || config.bstack?.version || "unknown",
    skill,
    tier,
    outcome,
    estTokens: tokens,
  };
  const target = resolveTelemetryPath(repoRoot, logPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.appendFileSync(target, JSON.stringify(event) + "\n", "utf8");
  return { recorded: true, path: target, event };
}

export function summarizeTelemetry({ repoRoot = DEFAULT_REPO_ROOT, logPath = null } = {}) {
  const target = resolveTelemetryPath(repoRoot, logPath);
  const summary = {
    path: target,
    exists: fs.existsSync(target),
    totalEvents: 0,
    totalEstTokens: 0,
    bySkill: Object.create(null),
    byTier: Object.create(null),
    byOutcome: Object.create(null),
    byVersion: Object.create(null),
  };
  if (!summary.exists) return summary;

  const lines = fs.readFileSync(target, "utf8").split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    let ev;
    try {
      ev = JSON.parse(line);
    } catch {
      continue;
    }
    if (!ev || typeof ev.skill !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(ev.skill)) continue;
    summary.totalEvents++;
    const tok = Number.isFinite(Number(ev.estTokens)) && Number(ev.estTokens) >= 0 ? Number(ev.estTokens) : 0;
    summary.totalEstTokens += tok;

    if (!summary.bySkill[ev.skill]) {
      summary.bySkill[ev.skill] = { invocations: 0, pass: 0, fail: 0, blocked: 0, skipped: 0, estTokens: 0 };
    }
    const sk = summary.bySkill[ev.skill];
    sk.invocations++;
    sk.estTokens += tok;
    if (VALID_OUTCOMES.has(ev.outcome)) sk[ev.outcome]++;

    const tier = VALID_TIERS.has(ev.tier) ? ev.tier : "unknown";
    summary.byTier[tier] = (summary.byTier[tier] || 0) + 1;
    const outcome = VALID_OUTCOMES.has(ev.outcome) ? ev.outcome : "unknown";
    summary.byOutcome[outcome] = (summary.byOutcome[outcome] || 0) + 1;
    const ver = typeof ev.version === "string" && /^[a-zA-Z0-9._-]+$/.test(ev.version) ? ev.version : "unknown";
    summary.byVersion[ver] = (summary.byVersion[ver] || 0) + 1;
  }
  return summary;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === "--help" || cmd === "-h") {
    console.log("Usage:");
    console.log("  node scripts/telemetry/telemetry.mjs record --skill <name> [--tier <tier>] [--outcome <pass|fail|blocked|skipped>] [--tokens <n>] [--force]");
    console.log("  node scripts/telemetry/telemetry.mjs report [--json]");
    console.log("  node scripts/telemetry/telemetry.mjs clear");
    process.exit(0);
  }

  let json = false;
  let force = false;
  let skill = null;
  let tier = "standard";
  let outcome = "pass";
  let tokens = 0;
  let logPath = null;
  function requireArgValue(list, idx, flag) {
    if (idx + 1 >= list.length || !list[idx + 1] || list[idx + 1].startsWith("--")) {
      console.error(`Missing value for ${flag}`);
      process.exit(1);
    }
    return list[idx + 1];
  }

  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === "--json") json = true;
    else if (rest[i] === "--force") force = true;
    else if (rest[i] === "--skill") skill = requireArgValue(rest, i++, "--skill");
    else if (rest[i] === "--tier") tier = requireArgValue(rest, i++, "--tier");
    else if (rest[i] === "--outcome") outcome = requireArgValue(rest, i++, "--outcome");
    else if (rest[i] === "--tokens") tokens = Number(requireArgValue(rest, i++, "--tokens"));
    else if (rest[i] === "--log") logPath = requireArgValue(rest, i++, "--log");
    else {
      console.error(`Unknown argument: ${rest[i]}`);
      process.exit(1);
    }
  }

  if (cmd === "record") {
    const res = recordEvent({ skill, tier, outcome, estTokens: tokens, force, logPath });
    if (json) console.log(JSON.stringify(res, null, 2));
    else if (res.recorded) console.log(`Recorded telemetry event for "${skill}" (${tier}, ${outcome}, ~${tokens} tok).`);
    else console.log("Telemetry is disabled (opt-in: set telemetry_enabled: true in config/bstack.yml, BSTACK_TELEMETRY=1, or --force).");
  } else if (cmd === "report") {
    const rep = summarizeTelemetry({ logPath });
    if (json) {
      console.log(JSON.stringify(rep, null, 2));
    } else {
      console.log(`Bstack Local Telemetry Report (${rep.totalEvents} events, ~${rep.totalEstTokens} est. tokens)`);
      const ranked = Object.entries(rep.bySkill).sort((a, b) => b[1].invocations - a[1].invocations);
      for (const [name, st] of ranked) {
        console.log(`  - ${name}: ${st.invocations} run(s) [pass=${st.pass}, fail=${st.fail}, blocked=${st.blocked}] (~${st.estTokens} tok)`);
      }
    }
  } else if (cmd === "clear") {
    const target = resolveTelemetryPath(DEFAULT_REPO_ROOT, logPath);
    if (fs.existsSync(target)) fs.unlinkSync(target);
    console.log(`Cleared local telemetry log: ${target}`);
  } else {
    console.error(`Unknown command: ${cmd}`);
    process.exit(1);
  }
}

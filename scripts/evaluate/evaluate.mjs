#!/usr/bin/env node
// Bstack Phase 6 deterministic evaluation runner & baseline regression checker.
// Usage:
//   node scripts/evaluate/evaluate.mjs [--json] [--baseline <path>] [--write-baseline <path>]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listFilesRecursive, exists } from "../lib/fs-utils.mjs";
import { DEFAULT_REPO_ROOT, discoverSkills, loadConfig } from "../lib/config.mjs";
import { runValidation, extractPositiveTriggerTokens } from "../validate/validate.mjs";

function tokenizePrompt(text) {
  const tokens = new Set();
  const raw = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9/\-\s]/g, " ")
    .split(/\s+/);
  for (const item of raw) {
    const clean = item.replace(/^\//, "");
    if (clean.length >= 3) {
      tokens.add(clean);
      if (clean.endsWith("s") && clean.length >= 5) tokens.add(clean.slice(0, -1));
      else if (clean.length >= 4) tokens.add(`${clean}s`);
    }
    if (clean.includes("-")) {
      const parts = clean.split("-").filter((p) => p.length >= 3);
      for (const p of parts) tokens.add(p);
      for (let i = 0; i + 1 < parts.length; i++) {
        tokens.add(`${parts[i]}-${parts[i + 1]}`);
      }
    }
  }
  return tokens;
}

export function rankSkillsForPrompt(prompt, skills) {
  const promptLower = String(prompt || "").toLowerCase();
  const promptTokens = tokenizePrompt(prompt);
  const scored = [];

  for (const s of skills) {
    const name = s.frontmatter?.data?.name || s.dirName;
    const desc = s.frontmatter?.data?.description || "";
    const posTokens = extractPositiveTriggerTokens(desc);
    const nameParts = name.split("-").filter((p) => p.length >= 3);

    let score = 0;
    // Explicit slash command or exact skill name mention
    if (promptLower.includes(`/${name}`) || promptLower.includes(name)) {
      score += 10;
    }
    // Positive description token hits
    let tokenHits = 0;
    for (const tok of posTokens) {
      if (promptTokens.has(tok)) {
        tokenHits++;
        score += 2;
      }
    }
    // Name-part hits
    for (const part of nameParts) {
      if (promptTokens.has(part)) {
        score += 1.5;
      }
    }
    if (score > 0) {
      scored.push({ name, category: s.category, score: Number(score.toFixed(2)), tokenHits });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return scored;
}

export function evaluateRoutingDataset(datasetPath, skills) {
  const raw = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
  const cases = Array.isArray(raw.cases) ? raw.cases : [];
  let passed = 0;
  let top1Hits = 0;
  let positiveCases = 0;
  const details = [];

  for (const c of cases) {
    const ranked = rankSkillsForPrompt(c.prompt, skills);
    const top3 = ranked.slice(0, 3).map((r) => r.name);
    const top1 = ranked[0] || null;
    const expected = Array.isArray(c.expectedSkills) ? c.expectedSkills : [];
    const forbidden = Array.isArray(c.forbiddenSkills) ? c.forbiddenSkills : [];

    let ok = true;
    const reasons = [];
    if (expected.length === 0) {
      // Negative control: top score must stay low (no strong false-positive trigger)
      if (top1 && top1.score >= 4) {
        ok = false;
        reasons.push(`Negative control over-triggered "${top1.name}" (score=${top1.score})`);
      }
    } else {
      positiveCases++;
      const missing = expected.filter((e) => !top3.includes(e));
      if (missing.length > 0) {
        ok = false;
        reasons.push(`Expected [${missing.join(", ")}] not in top-3 [${top3.join(", ")}]`);
      }
      if (top1 && expected.includes(top1.name)) {
        top1Hits++;
      }
    }

    if (top1 && forbidden.includes(top1.name)) {
      ok = false;
      reasons.push(`Forbidden skill "${top1.name}" ranked #1`);
    }

    if (ok) passed++;
    details.push({
      id: c.id,
      ok,
      top3,
      top1Score: top1 ? top1.score : 0,
      reasons,
    });
  }

  const total = cases.length;
  return {
    dataset: path.basename(datasetPath),
    total,
    passed,
    failed: total - passed,
    passRate: total > 0 ? Number((passed / total).toFixed(4)) : 1,
    top1Accuracy: positiveCases > 0 ? Number((top1Hits / positiveCases).toFixed(4)) : 1,
    details,
  };
}

export function compareWithBaseline(current, baseline) {
  const regressions = [];
  if (!baseline || typeof baseline !== "object") return regressions;

  if (typeof baseline.routing?.passRate === "number" && current.routing.passRate < baseline.routing.passRate) {
    regressions.push(
      `Routing passRate regressed: ${(current.routing.passRate * 100).toFixed(1)}% < baseline ${(baseline.routing.passRate * 100).toFixed(1)}%`
    );
  }
  if (
    typeof baseline.validation?.alwaysLoadedEstTokens === "number" &&
    current.validation.alwaysLoadedEstTokens > Math.ceil(baseline.validation.alwaysLoadedEstTokens * 1.05)
  ) {
    regressions.push(
      `alwaysLoadedEstTokens grew >5%: ${current.validation.alwaysLoadedEstTokens} > ${baseline.validation.alwaysLoadedEstTokens}`
    );
  }
  if (
    typeof baseline.validation?.overlapWarnings === "number" &&
    current.validation.overlapWarnings > baseline.validation.overlapWarnings
  ) {
    regressions.push(
      `Overlap warnings increased: ${current.validation.overlapWarnings} > ${baseline.validation.overlapWarnings}`
    );
  }
  if (
    typeof baseline.validation?.depGraphCycles === "number" &&
    current.validation.depGraphCycles > baseline.validation.depGraphCycles
  ) {
    regressions.push(
      `Dependency cycles increased: ${current.validation.depGraphCycles} > ${baseline.validation.depGraphCycles}`
    );
  }
  return regressions;
}

export function runEvaluation({ repoRoot = DEFAULT_REPO_ROOT, baselinePath = null } = {}) {
  const config = loadConfig(repoRoot);
  const evalRoot = path.join(repoRoot, "evaluations");
  const buckets = ["datasets", "test-cases", "baselines", "results"];
  const bucketCounts = {};
  for (const bucket of buckets) {
    const dir = path.join(evalRoot, bucket);
    const files = exists(dir) ? listFilesRecursive(dir).filter((f) => f !== "README.md") : [];
    bucketCounts[bucket] = files.length;
  }

  const skills = discoverSkills(repoRoot, config.categories).filter((s) => s.hasSkillMd);
  const testCaseFiles = exists(path.join(evalRoot, "test-cases"))
    ? listFilesRecursive(path.join(evalRoot, "test-cases")).filter((f) => f !== "README.md")
    : [];
  const missingEval = skills
    .filter((s) => !testCaseFiles.some((f) => f.startsWith(`${s.category}-${s.dirName}-`) && f.endsWith(".md")))
    .map((s) => `${s.category}/${s.dirName}`);

  const validation = runValidation(repoRoot);
  const defaultDataset = path.join(evalRoot, "datasets", "routing-eval-v1.json");
  const routing = exists(defaultDataset)
    ? evaluateRoutingDataset(defaultDataset, skills)
    : { dataset: null, total: 0, passed: 0, failed: 0, passRate: 1, top1Accuracy: 1, details: [] };

  const report = {
    version: config.bstack.version,
    phase: config.bstack.phase,
    bucketCounts,
    evalCoverage: {
      covered: skills.length - missingEval.length,
      total: skills.length,
      missing: missingEval,
    },
    validation: {
      ok: validation.ok,
      alwaysLoadedEstTokens: validation.stats.alwaysLoadedEstTokens,
      explicitOnlyEstTokens: validation.stats.explicitOnlyEstTokens,
      overlapWarnings: validation.stats.overlapWarnings,
      depGraphEdges: validation.stats.depGraphEdges,
      depGraphCycles: validation.stats.depGraphCycles,
      brokenSkillRefs: validation.stats.brokenSkillRefs,
      brokenObsidianLinks: validation.stats.brokenObsidianLinks,
    },
    routing,
    regressions: [],
  };

  if (baselinePath && !exists(baselinePath)) {
    throw new Error(`Explicit baseline file not found: ${baselinePath}`);
  }
  const resolvedBaseline =
    baselinePath ||
    (exists(path.join(evalRoot, "baselines", `v${config.bstack.version}-baseline.json`))
      ? path.join(evalRoot, "baselines", `v${config.bstack.version}-baseline.json`)
      : null);

  if (resolvedBaseline && exists(resolvedBaseline)) {
    const baseline = JSON.parse(fs.readFileSync(resolvedBaseline, "utf8"));
    report.baselineFile = path.relative(repoRoot, resolvedBaseline).replace(/\\/g, "/");
    report.regressions = compareWithBaseline(report, baseline);
  }

  report.ok = report.validation.ok && report.routing.failed === 0 && report.regressions.length === 0;
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let json = false;
  let baselinePath = null;
  let writeBaselinePath = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--json") {
      json = true;
    } else if (args[i] === "--baseline") {
      if (i + 1 >= args.length || !args[i + 1] || args[i + 1].startsWith("--")) {
        console.error("Missing value for --baseline");
        process.exit(1);
      }
      baselinePath = path.resolve(args[++i]);
    } else if (args[i] === "--write-baseline") {
      if (i + 1 >= args.length || !args[i + 1] || args[i + 1].startsWith("--")) {
        console.error("Missing value for --write-baseline");
        process.exit(1);
      }
      writeBaselinePath = path.resolve(args[++i]);
    } else if (args[i] === "--help" || args[i] === "-h") {
      console.log("Usage: node scripts/evaluate/evaluate.mjs [--json] [--baseline <path>] [--write-baseline <path>]");
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${args[i]}`);
      process.exit(1);
    }
  }

  const report = runEvaluation({ repoRoot: DEFAULT_REPO_ROOT, baselinePath });

  if (writeBaselinePath && report.ok) {
    fs.mkdirSync(path.dirname(writeBaselinePath), { recursive: true });
    const snapshot = {
      version: report.version,
      createdAt: new Date().toISOString().slice(0, 10),
      validation: report.validation,
      routing: {
        dataset: report.routing.dataset,
        total: report.routing.total,
        passed: report.routing.passed,
        passRate: report.routing.passRate,
        top1Accuracy: report.routing.top1Accuracy,
      },
    };
    fs.writeFileSync(writeBaselinePath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
  } else if (writeBaselinePath && !report.ok && !json) {
    console.error("Skipped --write-baseline because evaluation failed.");
  }

  if (json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Bstack Evaluation Runner (v${report.version}, phase: ${report.phase}): ${report.ok ? "PASS" : "FAIL"}`);
    console.log(`  Eval suite coverage: ${report.evalCoverage.covered}/${report.evalCoverage.total} native skills`);
    console.log(
      `  Routing dataset (${report.routing.dataset || "none"}): ${report.routing.passed}/${report.routing.total} passed (top-1 accuracy: ${(report.routing.top1Accuracy * 100).toFixed(1)}%)`
    );
    console.log(
      `  Budget & graph: alwaysLoaded~=${report.validation.alwaysLoadedEstTokens}tok, explicitOnly~=${report.validation.explicitOnlyEstTokens}tok, overlaps=${report.validation.overlapWarnings}, depEdges=${report.validation.depGraphEdges}, cycles=${report.validation.depGraphCycles}`
    );
    if (report.baselineFile) {
      console.log(`  Baseline (${report.baselineFile}): ${report.regressions.length === 0 ? "no regressions" : `${report.regressions.length} regression(s)`}`);
    }
    for (const d of report.routing.details.filter((x) => !x.ok)) {
      console.log(`  FAIL ${d.id}: ${d.reasons.join("; ")}`);
    }
    for (const r of report.regressions) {
      console.log(`  REGRESSION: ${r}`);
    }
  }
  process.exit(report.ok ? 0 : 1);
}

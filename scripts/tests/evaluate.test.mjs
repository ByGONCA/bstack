import test from "node:test";
import assert from "node:assert/strict";
import { runEvaluation, compareWithBaseline } from "../evaluate/evaluate.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

test("real Bstack repository passes deterministic routing & governance evaluation", () => {
  const report = runEvaluation({ repoRoot: DEFAULT_REPO_ROOT });
  assert.equal(report.ok, true, `Expected eval PASS, failures: ${JSON.stringify(report.routing.details.filter((d) => !d.ok))}`);
  assert.equal(report.evalCoverage.covered, 40);
  assert.equal(report.routing.total >= 20, true);
  assert.equal(report.routing.failed, 0);
});

test("baseline comparator detects routing, token budget, overlap, and cycle regressions", () => {
  const baseline = {
    routing: { passRate: 1.0 },
    validation: { alwaysLoadedEstTokens: 2500, overlapWarnings: 0, depGraphCycles: 0 },
  };
  const regressed = {
    routing: { passRate: 0.85 },
    validation: { alwaysLoadedEstTokens: 2700, overlapWarnings: 2, depGraphCycles: 1 },
  };
  const regs = compareWithBaseline(regressed, baseline);
  assert.equal(regs.length, 4);
});

test("explicit missing baseline throws instead of silently passing", () => {
  assert.throws(() =>
    runEvaluation({ repoRoot: DEFAULT_REPO_ROOT, baselinePath: "evaluations/baselines/does-not-exist.json" })
  );
});

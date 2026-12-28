import path from "node:path";
import { listFilesRecursive, exists } from "../lib/fs-utils.mjs";
import { DEFAULT_REPO_ROOT, discoverSkills, loadConfig } from "../lib/config.mjs";

const config = loadConfig(DEFAULT_REPO_ROOT);
const evalRoot = path.join(DEFAULT_REPO_ROOT, "evaluations");
const buckets = ["datasets", "test-cases", "baselines", "results"];

console.log(`Bstack Evaluation Scaffolding Status (v${config.bstack.version}, phase: ${config.bstack.phase}; automated runner planned for Phase 6)`);
for (const bucket of buckets) {
  const dir = path.join(evalRoot, bucket);
  const files = exists(dir) ? listFilesRecursive(dir).filter((f) => f !== "README.md") : [];
  console.log(`  evaluations/${bucket}/: ${files.length} file(s)`);
}

const skills = discoverSkills(DEFAULT_REPO_ROOT, config.categories).filter((s) => s.hasSkillMd);
const testCaseFiles = exists(path.join(evalRoot, "test-cases"))
  ? listFilesRecursive(path.join(evalRoot, "test-cases")).filter((f) => f !== "README.md")
  : [];
const missingEval = skills
  .filter((s) => !testCaseFiles.some((f) => f.startsWith(`${s.category}-${s.dirName}-`) && f.endsWith(".md")))
  .map((s) => `${s.category}/${s.dirName}`);

console.log(`  Planned eval coverage: ${skills.length - missingEval.length}/${skills.length} native skills`);
if (missingEval.length > 0) {
  console.log(`  Missing eval suites: ${missingEval.join(", ")}`);
}
console.log("\nPlanned for Phase 6 (see brain/09 - Roadmap/Roadmap.md).");

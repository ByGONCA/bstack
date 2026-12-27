import path from "node:path";
import { listFilesRecursive, exists } from "../lib/fs-utils.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

const evalRoot = path.join(DEFAULT_REPO_ROOT, "evaluations");
const buckets = ["datasets", "test-cases", "baselines", "results"];

console.log("Bstack Evaluation Scaffolding Status (no automated eval engine implemented in v0.4.0)");
for (const bucket of buckets) {
  const dir = path.join(evalRoot, bucket);
  const files = exists(dir) ? listFilesRecursive(dir).filter((f) => f !== "README.md") : [];
  console.log(`  evaluations/${bucket}/: ${files.length} file(s)`);
}
console.log("\nPlanned for Phase 6 (see brain/09 - Roadmap/Roadmap.md).");

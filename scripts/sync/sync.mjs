import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInstall } from "../install/install.mjs";
import { DEFAULT_REPO_ROOT } from "../lib/config.mjs";

function parseArgs(argv) {
  const opts = {
    platform: null,
    scope: "user",
    projectRoot: process.cwd(),
    dest: null,
    category: null,
    skill: null,
    mode: "copy",
    modeExplicit: false,
    explicitOnly: false,
    noExplicitOnly: false,
    addNew: false,
    dryRun: false,
    json: false,
    syncOnly: true,
    repoRoot: DEFAULT_REPO_ROOT,
  };
  function requireVal(flag, idx) {
    if (idx >= argv.length || argv[idx] === undefined) {
      throw new Error(`Missing value for option ${flag}.`);
    }
    return argv[idx];
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--platform") opts.platform = requireVal(arg, ++i);
    else if (arg === "--scope") opts.scope = requireVal(arg, ++i);
    else if (arg === "--project-root") opts.projectRoot = requireVal(arg, ++i);
    else if (arg === "--dest") opts.dest = requireVal(arg, ++i);
    else if (arg === "--category") opts.category = requireVal(arg, ++i);
    else if (arg === "--skill") opts.skill = requireVal(arg, ++i);
    else if (arg === "--mode") {
      opts.mode = requireVal(arg, ++i);
      opts.modeExplicit = true;
    }
    else if (arg === "--repo-root") opts.repoRoot = path.resolve(requireVal(arg, ++i));
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--explicit-only") opts.explicitOnly = true;
    else if (arg === "--no-explicit-only") opts.noExplicitOnly = true;
    else if (arg === "--add-new") opts.addNew = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      console.log(`Usage: node scripts/sync/sync.mjs --platform <cursor|claude-code|codex|antigravity|all> [options]

Updates previously installed Bstack skills recorded in .bstack-manifest.json.
Refuses to silently overwrite locally modified destination files.

Options mirror scripts/install/install.mjs (--scope, --project-root, --dest, --category, --skill, --mode, --explicit-only, --no-explicit-only, --add-new, --dry-run, --json).`);
      process.exit(0);
    }
    const report = runInstall(opts);
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`Bstack sync report (os: ${report.os}, mode: ${report.mode}, dryRun: ${report.dryRun})`);
      for (const p of report.platforms) {
        console.log(`\nPlatform: ${p.platform} -> ${p.destination}`);
        console.log(`  Updated: ${p.updated.length} | Unchanged: ${p.unchanged.length} | Conflicts: ${p.skippedConflict.length} | Errors: ${p.errors.length}`);
        for (const note of p.notes) console.log(`  Note: ${note}`);
        for (const c of p.skippedConflict) console.log(`  Conflict [${c.skill}/${c.file}]: ${c.reason}`);
        for (const e of p.errors) console.log(`  Error: ${e}`);
      }
    }
    const hasErrors = report.platforms.some((p) => p.errors.length > 0);
    process.exit(hasErrors ? 1 : 0);
  } catch (err) {
    console.error(`Sync error: ${err.message}`);
    process.exit(1);
  }
}

# Installation & Synchronization

Bstack supports two installation paths:

1. **Community CLI (`npx skills`)** — For installing published skills directly from the public GitHub repo `ByGONCA/bstack`:
   ```powershell
   npx skills add ByGONCA/bstack
   npx skills add ByGONCA/bstack --skill <skill-name>
   ```
   *(Works directly against the 30 native skills under `skills/<category>/<skill-name>/SKILL.md`. `npx skills` uses GitHub directly as its registry — no npm publish required.)*
2. **Bstack local scripts** — Zero-dependency Node.js scripts (`.mjs`) with SHA-256 baseline tracking and non-destructive conflict detection. Requires **Node.js >= 20** (verified on Node.js 24.21.0 on Windows).

## Dry-Run First

Always preview changes before writing to platform directories:

```powershell
# All skills to a single platform (user scope)
node scripts/install/install.mjs --platform cursor --dry-run

# All supported platforms
node scripts/install/install.mjs --platform all --dry-run

# Selected category only
node scripts/install/install.mjs --platform claude-code --category engineering --dry-run

# Single skill only
node scripts/install/install.mjs --platform codex --skill my-skill --dry-run
```

## Real Installation (Copy Mode — Default)

```powershell
node scripts/install/install.mjs --platform cursor
```

### Explicit Destination Override

Useful for project-level installs or testing in an isolated directory:

```powershell
node scripts/install/install.mjs --platform cursor --dest C:\path\to\.cursor\skills
```

### Project Scope

Install into the current repository's project-level skill path:

```powershell
node scripts/install/install.mjs --platform antigravity --scope project --project-root C:\path\to\repo
```

### Optional `--explicit-only` Mode (pstack-Style Low Startup Context)

To keep startup metadata minimal on platforms that support `disable-model-invocation` (`cursor`, `claude-code`, `antigravity`), pass `--explicit-only` in copy mode. This injects `disable-model-invocation: true` **only** into installed copies (canonical `skills/` stays provider-agnostic) while keeping the `explicit_only_allowlist` from `config/bstack.yml` auto-invocable (`bstack-mode`, `dictation-intent`, `deep-research`, `codebase-research`, `idea-forge`).

All other installed skills stay on disk and are invoked manually via `/<skill-name>` or loaded lazily by `/bstack-mode`—cutting always-loaded metadata sharply as the catalog grows.

```powershell
node scripts/install/install.mjs --platform cursor --explicit-only
node scripts/install/install.mjs --platform claude-code --explicit-only
node scripts/install/install.mjs --platform antigravity --explicit-only
```

Platforms that do not declare `disable-model-invocation` support leave installed `SKILL.md` files unmodified and record a note in the report.

### Optional Symlink Mode

Copy is the default and safest mode. Symlinks are optional and opt-in:

```powershell
node scripts/install/install.mjs --platform cursor --mode symlink
```

On Windows, symlink creation may require Developer Mode or elevated privileges; if it fails, the installer reports a clear error and recommends copy mode.

## Synchronizing Updates

To update previously installed Bstack copies:

```powershell
node scripts/sync/sync.mjs --platform cursor --dry-run
node scripts/sync/sync.mjs --platform cursor
```

### Conflict & Safety Guarantees

- Tracks installed files and SHA-256 hashes in `<dest>/.bstack-manifest.json`.
- Never modifies the canonical `skills/` repository.
- Never deletes user-created files or external skills not listed in `.bstack-manifest.json`.
- Never silently overwrites a destination file whose hash differs from both the recorded baseline and the new canonical file (reports `conflict` and skips it).
- Prints a structured installation/sync report summarizing `installed`, `updated`, `unchanged`, `skippedConflict`, `unsupported`, and `errors`.
- `sync.mjs` preserves per-skill `explicitOnly: true` flags recorded in `.bstack-manifest.json` and safely prunes unmodified orphaned files and skills.

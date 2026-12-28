# Dependencies & Permissions Guard (`deps-and-permissions-guard`)

- **Category**: `security`
- **Invocation**: `/deps-guard` or when adding/upgrading dependencies, CI workflows, or API/OAuth/IAM permissions.
- **Bundled resources**:
  - `scripts/scan-deps.mjs` — zero-dependency scanner for `package.json` manifests (floating ranges, install scripts, git/http sources, missing lockfile).

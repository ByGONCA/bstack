---
name: release-and-ci-guard
description: Verify release readiness (CI matrix, semver, build/package dry-run, rollback plan, artifact hygiene, smoke check). Use on /release or before tagging/publishing; not for PR diffs (cold-review).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Release & CI Guard (`/release`)

## Mission

Make releases boring and reversible—verifying CI parity, version bumps, clean packaging, rollback steps, and post-release smoke checks **before** tagging, deploying, or publishing.

## Scope & Boundaries

- **In scope (`engineering`)**: CI workflow checks (OS/runtime matrix, caching, least-privilege `permissions:`), semver + changelog alignment, build/package dry-run, rollback plan, smoke-test checklist, and clean-tree/no-secret check.
- **Out of scope**: Pushing, tagging, deploying, or publishing externally **without explicit owner approval**.

## Workflow

1. **Inspect release surface**: Check `git status`, latest tag, version manifest(s), `CHANGELOG.md`, and CI workflow files.
2. **Verify CI & build gates**: Run local build/typecheck/tests and check CI covers all target OS/runtimes (Windows/Linux/macOS when applicable).
3. **Check artifact & secret hygiene**: Ensure build outputs exclude `.env*`, dev fixtures, source secrets, or unintended files.
4. **Confirm rollback & smoke check**: Write a 2-line rollback path and 1–3 post-release smoke checks proving the artifact boots and handles the primary user flow.
5. **Emit verdict & pause before irreversible actions**: Lead with 1 micro-trace (`Release: <READY|BLOCKED> (v<ver>, <N> checks, rollback=<yes|no>)`). Never tag/push/deploy/publish until the owner confirms.

## Constraints

- Never push, tag, publish packages, or trigger production deploys without explicit owner authorization.
- Never claim CI passed on another OS when only run locally on one OS.

## Completion Criteria

- Micro-trace emitted with honest local-vs-CI status, clean-tree check, artifact hygiene, and rollback plan.

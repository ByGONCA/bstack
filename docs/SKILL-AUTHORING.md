# Skill Authoring & First-Time Developer Handoff Guide

Use this 15-step workflow directly from VS Code, Cursor, Claude Code, Codex, or Antigravity to create and ship a native Bstack skill.

## 15-Step Workflow

1. **Choose a category** — Pick the single category owning the skill's primary outcome (`core`, `engineering`, `orchestration`, `design`, `security`, or `product`) from `config/categories.yml`.
2. **Define the purpose** — Write one sentence describing the exact problem solved and the observable outcome.
3. **Create its directory** — `skills/<category>/<skill-name>/` (lowercase `a-z`, `0-9`, single hyphens `-`, max 64 chars, globally unique across all categories).
4. **Copy the canonical template** — Copy `templates/SKILL-TEMPLATE.md` to `SKILL.md` (and optionally `templates/SKILL-README-TEMPLATE.md` to `README.md`). Remove placeholder HTML comments.
5. **Write the activation description** — Keep `description` `<=400` chars (validator warns above 400; spec hard cap is 1024). State **what** the skill does, **when** an agent should invoke it, and explicit negative boundaries (`Not for ...`).
6. **Define workflow and constraints** — Write ordered, concrete steps, explicit **In Scope / Out of Scope** boundaries, failure handling, and destructive-action guardrails.
7. **Add references when needed** — Move bulky background material into `references/`, helpers into `scripts/`, and static files into `assets/` so `SKILL.md` stays lean.
8. **Validate frontmatter rules** — Confirm `name` matches the folder name exactly, `metadata` values are quoted strings, and avoid proprietary frontmatter fields.
9. **Run Bstack validation**:
   ```powershell
   node scripts/validate/validate.mjs
   ```
10. **Preview installation (dry-run)**:
    ```powershell
    node scripts/install/install.mjs --platform antigravity --skill <skill-name> --dry-run
    ```
11. **Install into your target AI agent**:
    ```powershell
    node scripts/install/install.mjs --platform antigravity --skill <skill-name>
    ```
    *(Copy mode is default and safe on Windows. Pass `--platform all` to install everywhere, or `--dest <path>` to target a custom folder.)*
12. **Test actual agent discovery** — Start a fresh session in the target tool and verify the skill appears (via auto-match or `/<skill-name>` where supported).
13. **Evaluate behavior** — Add a planned suite at `evaluations/test-cases/<category>-<skill-name>-suite.md` (or per-case files using `templates/EVALUATION-TEMPLATE.md`) recording positive/negative triggers, expected observable behavior, and failure conditions.
14. **Regenerate Obsidian indexes** — Run `node scripts/sync/gen-registry.mjs` to update `brain/03 - Skill System/Skill Registry.md` and `brain/04 - Categories/Categories Index.md`, then add a brief link on its category page in `brain/04 - Categories/`.
15. **Update version & changelog when warranted** — Record meaningful releases in `CHANGELOG.md` and `config/bstack.yml`. Small edits to an individual skill do **not** require rewriting architecture pages.

## Updating Later

Edit only the canonical file under `skills/<category>/<skill-name>/`, re-run `node scripts/validate/validate.mjs`, then run:

```powershell
node scripts/sync/sync.mjs --platform <id> --dry-run
node scripts/sync/sync.mjs --platform <id>
```

If you edited a destination copy locally, `sync.mjs` reports `skippedConflict` and refuses to overwrite your changes.

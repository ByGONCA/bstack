# Bstack Quality Standards

Every future skill added to `skills/<category>/<skill-name>/` must meet these minimum standards before installation or release.

## 1. Valid Frontmatter
- Must begin with YAML frontmatter enclosed by `---`.
- Required fields per [Agent Skills specification](https://agentskills.io/specification):
  - `name`: lowercase letters (`a-z`), numbers (`0-9`), and hyphens (`-`) only; max 64 chars; must not start or end with `-`; must match the parent folder name exactly.
  - `description`: non-empty, spec ceiling 1024 chars, **Bstack target `<=400` chars** (validator warns above 400 chars to keep always-loaded startup context under the `2200` tok warning / `2800` tok hard ceiling). State what the skill does, when to use it, and explicit negative boundaries (`Not for ...`).
- Optional standard fields only: `license`, `compatibility` (max 500 chars), `metadata` (string-to-string map), `allowed-tools` (experimental, space-separated string).
- Avoid proprietary frontmatter fields in canonical `SKILL.md` files.

## 2. Clear Activation Descriptions
- Concrete triggers (task types, artifacts, intents).
- No vague boilerplate like "helps with coding".

## 3. Explicit Scope
- State what is **in scope** and what is **out of scope**.
- Name the owning category and avoid encroaching on adjacent categories.

## 4. Operational Instructions
- Actionable, ordered steps an agent can execute consistently.
- Concrete decision rules instead of aspirational slogans.

## 5. Defined Constraints
- Safety boundaries, forbidden actions, and failure handling.
- Explicit mention of any destructive or irreversible action requiring user confirmation.

## 6. Completion Criteria
- Observable, checkable conditions proving the skill's task is done.

## 7. Relevant References & Size Budget
- Link only to files, scripts, or official specifications that actually exist inside the skill directory (`references/`, `scripts/`, `assets/`), so installed flat copies stay self-contained.
- Keep `SKILL.md` concise (`<=300` lines target; `500` lines hard error in `validate.mjs`). Place bulky background material in `references/`.

## 8. Self-Contained & Lean
- Do not bloat `SKILL.md` with generic boilerplate or repo-only paths that break when installed flat into `~/.cursor/skills/<name>/` or `~/.claude/skills/<name>/`.

## 9. Testable Behavior
- Each skill should have at least one planned behavioral evaluation case under `evaluations/test-cases/` (using `templates/EVALUATION-TEMPLATE.md`) specifying input, expected observable behavior, and failure conditions.

## Automated Gate

Run:

```powershell
node scripts/validate/validate.mjs
node scripts/sync/gen-registry.mjs --check
```

A skill is not ready for installation while validation reports errors.

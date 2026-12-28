# Obsidian Setup Questionnaire & Dry-Run Preview

Ask only the section matching the detected state. Keep questions brief and always include a `(Recommended)` default so the user can answer in seconds.

## Mode A — Create New Vault

1. **Scope & location**
   - *(Recommended)* Project vault inside this repo (e.g., `brain/` or `docs/vault/`).
   - Global/personal vault (outside repo, strictly isolated from project secrets).
   - Both (project vault + global vault with strict separation).
2. **Architecture depth**
   - *(Recommended)* **Lean AI Vault**: `Home.md` (L0 index), core domain folders, clean frontmatter, `.gitignore` hygiene.
   - **Full Bstack AI Architecture**: `00 - System/` (`Project Context.md`, `Navigation Map.md`, `Context Index.md`), ADRs, hybrid graph, `.base` views, and `.canvas` map.
   - **Minimal Starter**: Just `Home.md` + 2–3 folders you name.
3. **Optional extras** *(multi-select)*
   - *(Recommended)* Wire a 4-line **Project Memory Hook** in `AGENTS.md` so future chats automatically check the vault (and `Mistakes & Anti-Patterns.md`) before non-trivial work and save standing user rules/mistakes.
   - *(Recommended)* Seed a lean `Mistakes & Anti-Patterns.md` ledger (15–20 active entries cap, `Don't / Do / Why / Check`).
   - Commit safe `.obsidian/app.json` + `.gitignore` volatile workspace state.
   - Seed typed YAML relations (`depends_on`, `decided_by`) + starter architecture `.canvas`.
   - Seed initial notes from this repo's existing `README.md` / `AGENTS.md` / architecture docs.

## Mode B — Modify / Upgrade Existing Vault (Zero-Destruction Default)

1. **What should we upgrade?** *(multi-select)*
   - *(Recommended)* Add an AI routing layer (`Home.md` / `Navigation Map.md` / `Context Index.md`) without moving existing notes.
   - Add typed YAML edges (`depends_on`, `decided_by`) or an architecture `.canvas` map.
   - Audit & fix broken wikilinks, malformed frontmatter, or missing `.gitignore` rules.
   - Reorganize selected folders (requires explicit per-move approval).
2. **Touch policy**
   - *(Recommended)* **Additive-only**: create only new system/index files; never rename, move, or rewrite existing notes.
   - **Light polish**: allow adding missing frontmatter or fixing broken links in existing notes (shown in diff/plan first).
   - **Targeted restructure**: allow moving/renaming specifically approved folders.
3. **Protected zones (never touch)**
   - List any folders or notes to lock off-limits (e.g., `Daily/`, `Personal/`, `raw/`, `Templates/`, `Archive/`).

## Optional 4-Line Project Memory Hook (For `AGENTS.md`)

```markdown
## Obsidian Memory Loop (`<vault-path>/`)
- **Before non-trivial actions**: Check `<vault-path>/Home.md` (L0) and only the 1–2 matching domain notes/ADRs plus active matching items in `Mistakes & Anti-Patterns.md` (`obsidian-context-engineering`).
- **During & after work**: Save standing user rules/decisions to the canonical note, and reusable corrected AI mistakes to `Mistakes & Anti-Patterns.md` (`obsidian-knowledge-extractor`); log 1 line (`Obsidian: updated <path> — <why>`).
```

## Mandatory Dry-Run Plan Template (Wait for Approval Before Writing)

```markdown
### Obsidian Setup Plan (Dry Run — No Files Written Yet)
- **Mode**: Create New | Modify Existing (Additive-Only / Light Polish / Restructure)
- **Target Vault**: `<exact path>`
- **Create**: `<list of new files>`
- **Update**: `<list of edited files + 1-line reason>` (or "None")
- **Protected / Untouched**: `<list of locked folders/files>`
- **Verification**: `audit-vault.mjs <vault> --summary` after applying

Reply to confirm, or tell me what to add/remove before I touch any file.
```

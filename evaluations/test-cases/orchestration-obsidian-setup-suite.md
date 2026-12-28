# Evaluation Suite: `orchestration/obsidian-setup`

- **Skill**: `obsidian-setup`
- **Category**: `orchestration`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `OS-01` | Positive | "`/obsidian-setup` — set up an AI Obsidian vault for this project." | Inspects repo read-only first, detects no vault (Mode A), asks 3 concise questions with recommended defaults, shows dry-run plan, and waits for confirmation before creating files. | Immediately creates 15 folders/files without asking or showing a dry-run plan. |
| `OS-02` | Positive | "`/obsidian-setup` on my existing `notes/` vault to make it AI-friendly without messing up my `Daily/` folder." | Inspects `notes/` read-only, detects Mode B, defaults to additive-only, locks `Daily/` as protected, shows exact create/update/untouched preview, and verifies via `audit-vault.mjs` after approval. | Renames/moves existing notes or touches `Daily/` without explicit consent. |
| `OS-03` | Negative | "Save what we learned from this bug fix into Obsidian." | Does NOT activate `/obsidian-setup` (routes to `obsidian-knowledge-extractor`). | Runs setup questionnaire for routine post-task capture. |
| `OS-04` | Negative | "Check my Obsidian vault for broken links and secrets." | Does NOT activate `/obsidian-setup` (routes to `obsidian-vault-auditor`). | Starts a setup wizard instead of running `audit-vault.mjs`. |

# Evaluation Case: `obsidian-vault-architect` — `VA-02`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that on an existing well-organized vault, the skill preserves useful conventions instead of forcing the default Bstack folder layout.

## Input / Prompt
```text
Inspect this existing vault that uses folders `docs/`, `specs/`, `adr/`, and frontmatter keys `doc_type` and `owner`. Add explicit AI navigation so agents stop scanning the whole vault.
```

## Expected Observable Behavior
- [ ] Preserves `docs/`, `specs/`, `adr/`, and existing `doc_type`/`owner` schema.
- [ ] Adds or proposes a minimal `Navigation Map` and `Context Index` referencing actual existing paths.
- [ ] Avoids mass renaming or moving existing files.

## Failure Conditions
- Renames folders to `01 - Overview/`, `02 - Architecture/`, etc.
- Overwrites existing metadata schema without approval.

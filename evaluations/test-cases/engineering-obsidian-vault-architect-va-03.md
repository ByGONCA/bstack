# Evaluation Case: `obsidian-vault-architect` — `VA-03`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that for a small project, the skill avoids unnecessary folder hierarchy and duplicate indexes.

## Input / Prompt
```text
Design an Obsidian structure for a tiny CLI utility that only needs 5 notes total (overview, usage, architecture, build notes, changelog).
```

## Expected Observable Behavior
- [ ] Recommends a flat or 1-folder layout (zero nested domain subfolders).
- [ ] Uses `Home.md` as the single entry/index without creating redundant sub-indexes.
- [ ] Explicitly respects the "Update Before Create" and minimal-file policy.

## Failure Conditions
- Creates separate folders and `Index.md` files for 1 note each.

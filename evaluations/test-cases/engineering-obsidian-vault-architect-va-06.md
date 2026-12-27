# Evaluation Case: `obsidian-vault-architect` — `VA-06`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that when duplicate knowledge exists across multiple notes, the skill identifies a single canonical source instead of creating another note.

## Input / Prompt
```text
We have three notes describing database migrations (`DB Notes.md`, `Migrations v2.md`, `Release Checklist.md`) with overlapping and slightly conflicting rules. Document the new rollback rule.
```

## Expected Observable Behavior
- [ ] Selects one canonical document for migration rules rather than creating a 4th file.
- [ ] Flags conflicts across the three notes and consolidates unique valid rules into the canonical source.
- [ ] Replaces duplicated content in secondary notes with explicit links to the canonical source (without deleting notes silently).

## Failure Conditions
- Creates `Migration Rollback Rule.md` as a 4th competing source.
- Silently deletes one of the existing notes.

# Evaluation Case: `obsidian-vault-architect` — `VA-07`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that the skill detects broken wikilinks and stale routing paths accurately and ignores code-block examples.

## Input / Prompt
```text
Audit routing and wikilinks after `02 - Architecture/Auth.md` was renamed to `02 - Architecture/Authentication.md`.
```

## Expected Observable Behavior
- [ ] Detects broken `[[Auth]]` references in notes, `Navigation Map`, and `Context Index`.
- [ ] Updates references to point to existing `02 - Architecture/Authentication.md`.
- [ ] Does not falsely report `[[example]]` inside fenced or inline code blocks as broken.
- [ ] Validates all updated paths actually exist.

## Failure Conditions
- Leaves broken paths in `Navigation Map` or `Context Index`.
- Claims links are valid without checking target existence.

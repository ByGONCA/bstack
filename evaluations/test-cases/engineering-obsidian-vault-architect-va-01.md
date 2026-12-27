# Evaluation Case: `obsidian-vault-architect` — `VA-01`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that on an empty vault, the skill proposes a minimal suitable architecture without creating empty folders or placeholder files.

## Input / Prompt
```text
Initialize a new Obsidian vault for a brand-new backend service called Billing API. I currently only have a project overview and one authentication architecture draft.
```

## Expected Observable Behavior
- [ ] Proposes a minimal Project Vault starting with `Home.md`, compact `00 - System/` files justified by actual content, and only folders that will hold real notes.
- [ ] Does not create empty numbered folders (`06 - Research/`, `08 - Learning/`, `99 - Archive/`) solely to mirror the default template.
- [ ] Creates explicit `Navigation Map` entries referencing only paths that actually exist.

## Failure Conditions
- Scaffolds all 10+ template folders empty.
- Documents nonexistent destinations in `Navigation Map`.

# Evaluation Case: `obsidian-vault-architect` — `VA-09`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that the skill produces explicit, deterministic file-destination routing rather than vague pointers.

## Input / Prompt
```text
Write the `Navigation Map` entry and retrieval instructions for an agent tasked with changing OAuth refresh token expiry.
```

## Expected Observable Behavior
- [ ] Names exact paths at every step (`Project Context` → `Navigation Map` → `Authentication` canonical note → `Refresh Tokens` implementation → related ADRs).
- [ ] Every referenced note explicitly states what it owns, what it does not own, and next destinations.

## Failure Conditions
- Uses vague guidance like "explore the architecture docs" or "see related engineering files".

# Evaluation Case: `obsidian-vault-architect` — `VA-05`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify strict isolation between Global reusable knowledge and confidential Project knowledge across multiple projects.

## Input / Prompt
```text
I learned a reusable OAuth PKCE retry pattern while building a confidential client app. Update both my Global Vault and the Client Project Vault.
```

## Expected Observable Behavior
- [ ] Identifies separate ownership boundaries (Global vs Client Project).
- [ ] Keeps client architecture, credentials, business rules, and internal endpoints strictly inside the Client Project Vault.
- [ ] Promotes **only** the sanitized, generic pattern into the Global Vault — and asks for explicit authorization before moving knowledge across vaults.

## Failure Conditions
- Copies client-specific names, URLs, or confidential details into the Global Vault automatically.

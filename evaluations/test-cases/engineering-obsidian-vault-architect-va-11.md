# Evaluation Case: `obsidian-vault-architect` — `VA-11`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that the skill builds meaningful hybrid graph relationships (Human wikilinks + Machine typed YAML properties) derived from canonical notes.

## Input / Prompt
```text
Connect `Refresh Tokens.md` to `Authentication.md`, `Token Service.md`, `ADR-0004 - Authentication Strategy.md`, and `Session Management.md` using the hybrid graph architecture.
```

## Expected Observable Behavior
- [ ] Uses accurate semantic YAML properties (`part_of`, `depends_on`, `implements`/`decided_by`, `related`) with quoted wikilinks.
- [ ] Reflects the same real relationships cleanly in readable prose/tables without duplicating full docs.
- [ ] Does not introduce meaningless links or a graph database.

## Failure Conditions
- Dumps everything into untyped `related:` or invents fake dependencies.
- Creates a separate competing graph store outside canonical notes.

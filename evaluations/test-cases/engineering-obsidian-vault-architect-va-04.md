# Evaluation Case: `obsidian-vault-architect` — `VA-04`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify that for a complex multi-domain project, the skill establishes explicit modular navigation with domain indexes and clear entry points.

## Input / Prompt
```text
Our SaaS platform has 60+ notes across auth, billing, ingestion, UI design system, ADRs, incident runbooks, and research. Agents keep reading the wrong files. Design the navigation architecture.
```

## Expected Observable Behavior
- [ ] Establishes the 5-level hierarchy: `Home.md` → `Navigation Map` → domain index → canonical document → supporting doc.
- [ ] Defines concise domain indexes where each link includes a 1-line description of what its destination contains.
- [ ] Identifies canonical source-of-truth documents for each major domain.

## Failure Conditions
- Leaves bare unannotated link lists.
- Tells agents to "search the vault" without explicit routing destinations.

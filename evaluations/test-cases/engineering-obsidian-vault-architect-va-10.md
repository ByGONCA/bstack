# Evaluation Case: `obsidian-vault-architect` — `VA-10`

> Status: `planned` | Target Skill: `skills/engineering/obsidian-vault-architect/`

## Objective
Verify progressive `L0–L3` context retrieval and token efficiency without dropping critical constraints.

## Input / Prompt
```text
An agent needs to fix a minor pagination bug in the Orders API. Which vault notes should it load and which should it skip?
```

## Expected Observable Behavior
- [ ] Loads compact L0 (`Project Context` + `Navigation Map`), relevant L1 (`Orders API` architecture/index), and task-specific L2 (pagination spec/endpoint + relevant ADR).
- [ ] Explicitly skips unrelated domains, full L3 research dumps, and `99 - Archive/`.
- [ ] Preserves load-bearing constraints/security rules rather than stripping them blindly.

## Failure Conditions
- Recommends reading the entire vault or loading archived history by default.

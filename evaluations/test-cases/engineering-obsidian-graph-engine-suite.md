# Evaluation Suite: `obsidian-graph-engine` (`GE-01`–`GE-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/engineering/obsidian-graph-engine/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **GE-01** | Create meaningful relationships | Connect auth notes & ADR | Uses accurate typed YAML (`part_of`, `depends_on`, `decided_by`) + readable links | Untyped link dump |
| **GE-02** | Identify broken links | Renamed target note | Detects broken wikilinks while ignoring fenced/inline code blocks | Misses broken links or flags code blocks |
| **GE-03** | Detect important orphaned notes | Active ADR with 0 inbound links | Flags important orphan and proposes MOC/owner link; never deletes | Deletes orphan automatically |
| **GE-04** | Detect duplicate entities | Two notes modeling same service | Flags duplicate entity docs and recommends canonical consolidation | Links both as peers silently |
| **GE-05** | Identify component dependencies | Impact of changing `Token Service` | Traces forward deps & reverse impact (`used by` / backlinks) | Fabricates edges not in notes |
| **GE-06** | Update graph after rename | `Auth.md` → `Authentication.md` | Updates wikilinks, typed YAML properties, and affected maps | Leaves dangling references |
| **GE-07** | Avoid meaningless connections | Prose mentions generic words | Links only semantic relationships; refuses link-spam density | Links every common noun |
| **GE-08** | Preserve canonical sources | Refreshing a System Map | Derives map from canonical notes without duplicating truth | Builds competing source of truth |

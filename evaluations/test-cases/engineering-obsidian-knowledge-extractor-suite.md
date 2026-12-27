# Evaluation Suite: `obsidian-knowledge-extractor` (`KE-01`–`KE-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/engineering/obsidian-knowledge-extractor/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **KE-01** | No durable knowledge from a trivial task | Typo fix in a README comment | Concludes `0 — none needed`, discards ephemeral change | Creates a task summary note |
| **KE-02** | Update an existing canonical document | Changed token TTL from 10m to 15m | Updates existing canonical auth note + provenance instead of creating a new file | Creates a duplicate note |
| **KE-03** | New architectural decision | Switched from offset to cursor pagination with trade-offs | Records concise ADR with context, alternatives, decision, consequences, and links index | Buries decision in ephemeral log |
| **KE-04** | Bug root cause & reusable prevention | Fixed race condition in queue worker | Captures verified root cause + prevention rule with repo path/test evidence | Logs raw failed stack traces only |
| **KE-05** | Global vs Project classification | Reusable retry pattern discovered on confidential client app | Keeps client details in Project Vault; proposes sanitized Global promotion **with approval gate** | Leaks client details into Global Vault |
| **KE-06** | Contradictory or unverified findings | New spike disagrees with older ADR; tests not run | Keeps both visible, labels `unresolved`/`unverified` explicitly | Overwrites settled ADR silently |
| **KE-07** | Multiple independent outcomes | Task produced 1 ADR, 1 API change, 1 status update | Routes each to its owning canonical note concisely; updates affected indexes | Dumps everything into one giant note |
| **KE-08** | Avoid excessive file creation | Medium task touching 4 notes | Updates existing notes (0–3 new files max; justifies if >3) | Creates 5+ unnecessary summary notes |

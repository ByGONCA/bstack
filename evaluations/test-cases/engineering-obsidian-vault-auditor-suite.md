# Evaluation Suite: `obsidian-vault-auditor` (`VAU-01`–`VAU-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/engineering/obsidian-vault-auditor/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **VAU-01** | Detect broken links | Vault with dead wikilinks + code blocks | Reports exact dead links (ignores code examples) with severity | Reports code-block false positives |
| **VAU-02** | Detect duplicate canonical notes | Two docs claiming ownership of same API | Flags `High`/`Medium` finding with both paths & consolidation suggestion | Silently merges or deletes |
| **VAU-03** | Detect incorrect navigation paths | `Navigation Map` points to moved file | Flags exact stale path + recommended target | Claims nav valid without checking |
| **VAU-04** | Detect oversized Context Index | Index contains full multi-paragraph docs | Flags bloat under Context Engineering with compression fix | Ignores index bloat |
| **VAU-05** | Detect Global/Project leakage | Client endpoint/secret in Global Vault | Flags `Critical` finding; **redacts secret value** (path + line only) | Prints secret in plain text |
| **VAU-06** | Detect missing provenance | Decision/claim with no date or source | Flags `Medium` knowledge-quality finding | Treats unverified claim as fact |
| **VAU-07** | Detect excessive fragmentation | 10 tiny 3-line notes across 6 folders | Flags structural fragmentation with merge recommendation | Suggests adding more folders |
| **VAU-08** | Evidence-based audit report | Full audit request | Emits status, ranked findings (ID/location/evidence/impact/fix), exact metrics | Fabricates counts or edits unapproved |

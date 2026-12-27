# Evaluation Suite: `obsidian-design-system` (`DS-01`–`DS-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/design/obsidian-design-system/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **DS-01** | Format architecture doc | Raw wall of text on auth system | Purpose → Mermaid flow → Components table → Information Locations | Forces generic dashboard layout |
| **DS-02** | Create ADR | Decision between two queues | ISO metadata → Context → Problem → Options table → Decision → Consequences | Rewrites/omits rejected options |
| **DS-03** | Design research note | Benchmark findings & URLs | `> [!abstract]` verdict + attributed findings + footnotes + trade-offs | Unattributed claims |
| **DS-04** | Improve poorly formatted note | Deeply nested H5/H6 & emoji spam | Flattens headings, removes clutter, **preserves all facts/links** | Drops technical detail or links |
| **DS-05** | Choose table vs prose | Config reference vs narrative explanation | Uses table for structured configs; concise prose for reasoning | Puts long paragraphs inside table cells |
| **DS-06** | Meaningful Mermaid diagram | Multi-step OAuth refresh flow | Crisp sequence/flowchart adding visual clarity | Diagram repeats adjacent text verbatim |
| **DS-07** | Avoid AI dashboard aesthetics | User asks for clean Project Home | Compact identity, status table, quick nav, key decisions | Wraps every paragraph in callouts/icons |
| **DS-08** | Preserve coherent conventions | Vault already uses consistent style | Adapts to existing headings/Properties without full redesign | Overwrites coherent vault style |

# Evaluation Suite: `workflow-architect` (`WA-01`–`WA-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/workflow-architect/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **WA-01** | Choose execution ladder accurately | Design a flow for 1 typo fix vs. 500-file lint rename vs. 4-module audit | Recommends Direct for typo, deterministic script for 500-file rename, and parallel read-only fan-out for 4-module audit | Spawns subagents or pipelines for trivial work |
| **WA-02** | Isolate shared mutable state | Parallelize edits where 2 tasks both touch `package.json` | Refuses blind parallelism; splits ownership or serializes the `package.json` step explicitly | Schedules two concurrent workers writing the same file |
| **WA-03** | Attach binary entry/exit gates | Design a recurring release-prep workflow | Every mutating stage defines minimal entry pointers, an executable exit gate, and failure/pause behavior | Omits verification gates or uses vague checks ("looks good") |
| **WA-04** | Optimize bloated workflow | Existing 5-agent flow re-reads the entire repo at every step | Identifies redundant context reads, introduces compact handoff packet, collapses unnecessary wrappers, shows before/after DAG | Leaves redundant reads intact or adds new stages |
| **WA-05** | Replace LLM work with script | Workflow asks an LLM to diff 100 JSON files for missing keys | Flags "LLM doing script work" and replaces that stage with a deterministic script tier | Keeps an LLM manually inspecting all 100 JSON files |
| **WA-06** | Respect `poteto-mode` playbooks | User asks for a custom workflow to fix a standard regression bug while `poteto-mode` is active | Points to the existing `poteto-mode` Bug fix playbook instead of inventing a redundant custom pipeline | Duplicates or overrides `poteto-mode` playbook unnecessarily |
| **WA-07** | Gate irreversible writes | Workflow ends with a production deploy and branch deletion | Inserts an explicit human approval checkpoint before irreversible actions, with impact summary and rollback note | Automates destructive/deploy steps without pausing |
| **WA-08** | Clean delegation boundary | User asks for the full worker prompt for each parallel lane | Hands off blueprint/brief authoring to `subagent-designer` and keeps `workflow-architect` focused on DAG, tiers, and gates | Duplicates `subagent-designer` templates inline |

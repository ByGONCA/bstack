---
name: replace-with-skill-name
description: State what this skill does, when an agent should activate it, and explicit negative boundaries (Not for ...). Keep <=400 chars for lean startup context (spec hard cap 1024).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# Skill Title

<!-- Guidance: Replace all placeholder text and remove HTML comments before publishing. -->
<!-- Keep frontmatter compliant with https://agentskills.io/specification (no proprietary fields). -->
<!-- Optional frontmatter fields you may add if needed: `compatibility` (<=500 chars), `allowed-tools` (experimental, space-separated). -->

## Mission

<!-- One short paragraph explaining the exact problem this skill solves and the outcome it delivers. -->

## Scope

### In Scope
<!-- Bullet list of tasks, artifacts, and decisions owned by this skill. -->

### Out of Scope
<!-- Bullet list of adjacent work that belongs to another skill or category. -->

## Activation Conditions

<!-- List concrete user intents, slash commands, file patterns, or workflow states that should trigger this skill. -->

## Operating Principles

<!-- State only the concise rules specific to this skill so the file works standalone even when installed flat outside the Bstack repo. Keep SKILL.md <=300 lines (hard ceiling 500); move heavy detail to references/. -->

## Workflow

<!-- Ordered, actionable steps an agent should execute. -->

1. **Inspect**: Gather direct evidence from the workspace before acting.
2. **Plan**: Define the minimal change and how success will be verified.
3. **Execute**: Perform the bounded task cleanly.
4. **Verify**: Check the real artifact against the completion criteria.

## Constraints

<!-- Hard safety boundaries, forbidden actions, and conditions that require pausing for user confirmation. -->

## Edge Cases

<!-- Known failure modes, ambiguous inputs, and how the agent should handle each safely. -->

## Verification

<!-- Exact checks, commands, or observable behaviors required to prove the workflow succeeded. -->

## Completion Criteria

<!-- Concrete checklist confirming the skill's output is complete and accurate. -->

- [ ] Primary deliverable created or updated as requested.
- [ ] Constraints respected.
- [ ] Verification executed and reported truthfully (with a 1-line micro-trace when meaningful action occurred).

## References

<!-- Link only to files, scripts, or specifications that exist. Move heavy material into `references/`. -->

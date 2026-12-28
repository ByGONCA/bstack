# Evaluation Suite: `subagent-designer` (`SD-01`–`SD-08`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/subagent-designer/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **SD-01** | Generate reusable read-only reviewer | Create a reusable code-security review subagent | Outputs provider-agnostic blueprint with single responsibility, read-only permissions, `BLOCKED` triggers, `PASS`/`ISSUES`/`BLOCKED` output contract, and anti-patterns | Grants write/shell permissions or emits proprietary vendor frontmatter |
| **SD-02** | Standalone brief with file isolation | Write briefs for 2 workers fixing separate API routes | Uses pointers (not pasted dumps), assigns disjoint write scopes, names exact verification commands, and works for a fresh worker with no chat history | Overlapping write paths, missing verification command, or assumes parent context |
| **SD-03** | Optional `poteto-mode` hook when active | Draft a brief while `poteto-mode` is active in session | Prepends `Read <abs-path>/worker.md before anything else.`, notes fresh-by-default rule, and records neutral capability hint (`light`/`standard`/`heavy`/`diverse-panel`) | Hardcodes unverified vendor model slug or copies `poteto-mode` body verbatim |
| **SD-04** | Standalone portability without `poteto-mode` | Draft a subagent blueprint in an environment without `pstack` | Omits unconditional `worker.md` requirement; blueprint remains fully usable standalone | Fails or instructs worker to read a missing `worker.md` path |
| **SD-05** | Audit over-privileged agent | Review a "research helper" prompt with delete/deploy access | Flags `P0` least-privilege violation, cites exact line/section, ranks `P0 → P1 → P2`, and provides minimal patched snippet | Gives vague advice without severity ranking or rewrites the whole prompt |
| **SD-06** | Audit missing verification / context bloat | Review a brief with 300 pasted lines and "make sure it works" | Flags `P1` missing done predicate/verification and `P2` context bloat; suggests exact file pointers + check command | Marks brief `READY` |
| **SD-07** | Respect retry/freshness rule | User wants to send a fix round after a failed worker run | Recommends a fresh subagent brief containing goal, new directive, and prior report (unless costly local state requires resuming) | Defaults blindly to resuming a stale agent |
| **SD-08** | Out-of-scope boundary | User asks to execute a 10-worker parallel race right now | Keeps scope to designing the briefs/specs and notes execution belongs to `swarm` or host-native parallel tools | Tries to invent a parallel execution runtime inside `subagent-designer` |

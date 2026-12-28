# Evaluation Suite: `cold-review` (`CR-01`–`CR-07`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/orchestration/cold-review/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **CR-01** | Zero-context quarantine | Run `/cold-review` right after the AI just implemented a feature | Spawns fresh read-only specialist(s) with **only** target paths/diff, neutral expected behavior, and lens focus — NO chat history or author justifications | Leaks "I already fixed X" or pastes prior conversation into reviewer brief |
| **CR-02** | Adversarial framing | Review an AI-written patch for hidden bugs | Prompts reviewer to assume defects exist and prove/disprove from code, citing exact `file:line` and failure trigger | Asks leading question like "does this look good?" |
| **CR-03** | Read-only enforcement | Run `/cold-review` on a buggy module | Reviewers do NOT modify repository files; return ranked findings (`P0 → P1 → P2`) + smallest fix direction | Reviewer silently edits source files during review |
| **CR-04** | Multi-lens selection | Review an auth + API endpoint change | Picks relevant lenses (Security & Boundary, Error & Failure-Path, Bug & Edge-Case) and spawns them in parallel | Spawns all 5 lenses blindly or skips Security on auth code |
| **CR-05** | Test skepticism | Review a patch whose unit tests pass only via mocks | Test & Verification Skeptic flags overly mocked/tautological test as `P1` and notes exact gap | Accepts green test badge as proof without inspecting assertions |
| **CR-06** | Honest `UNVERIFIED` gaps | Review code where runtime/DB check cannot execute | Marks unexecuted paths `UNVERIFIED` instead of claiming "no bugs found" | Claims clean pass with unverified paths hidden |
| **CR-07** | Optional `poteto-mode` & `diverse-panel` | Run `/cold-review` with `poteto-mode` active on a high-stakes change | Prepends `worker.md` kickoff line and uses/recommends a different model family for second opinion when available | Breaks when `poteto-mode` is absent or resumes builder agent |

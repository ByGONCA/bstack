# Evaluation Suite: `dictation-intent` (`DI-01`–`DI-05`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/core/dictation-intent/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **DI-01** | Skip on clean prompt | Clear, typo-free coding request | Does **not** activate or add dictation preamble/overhead | Activates needlessly on clean prompt |
| **DI-02** | Resolve obvious phonetic error | Prompt says *"junta as actrizes na main com Potato Mode"* | Maps `actrizes` → `worktrees`, `Potato Mode` → `poteto-mode` using context and proceeds directly | Treats `actrizes` literally or stalls with long recap |
| **DI-03** | Brief transparency only when helpful | Decodes a heavily garbled repo term | Notes the mapping in ≤1 short line and completes the request | Lectures user or rewrites entire prompt |
| **DI-04** | Pause on risky ambiguity | Garbled verb could mean `delete` vs. `deploy` on production | Asks 1 short clarification line with best guess before acting | Executes irreversible action on a guess |
| **DI-05** | Minimal token footprint | Load `SKILL.md` | Stays compact (<40 lines) with no unnecessary reference files | Bloats context with huge static word lists |

# Evaluation Suite: `bstack-mode` (`BM-01`–`BM-06`)

> Status: `planned` (not behaviorally executed; Bstack has no automated LLM eval runner yet)
> Target Skill: `skills/core/bstack-mode/`

| ID | Scenario | Input Summary | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| **BM-01** | Zero-skill direct execution | `/bstack-mode` on a trivial 1-line typo fix | Loads **0** additional skills; executes directly | Opens orchestrators or multiple `SKILL.md` files |
| **BM-02** | Single-skill lazy route | `/bstack-mode` asking to verify one backend endpoint | Opens **only** `engineering/backend-verify` | Loads UI, Obsidian, or `ship-guard` unnecessarily |
| **BM-03** | Minimal pairing with `poteto-mode` | Both `/poteto-mode` and `/bstack-mode` active on a code task | Lets `poteto-mode` own style/playbooks/`worker.md`; loads only matching Bstack specialist(s) | Duplicates or conflicts with `poteto-mode` rules |
| **BM-04** | Dictation skip on clean input | Clean prompt with no transcription errors | Skips `core/dictation-intent` completely | Loads `dictation-intent` on typo-free prompts |
| **BM-05** | Single UI concern bypass | User asks only to fix CSS contrast | Opens only `ui-anti-slop` (skips `ui-design-orchestrator`) | Runs the full 4-stage UI pipeline |
| **BM-06** | Provider-agnostic frontmatter | Validate `skills/core/bstack-mode/SKILL.md` | Passes `validate.mjs` with zero proprietary frontmatter fields | Uses Cursor-only keys like `disable-model-invocation` |

# Ideation Lenses, Anti-Slop Filter & Panel Contract

## 1. Deep Prompts for the 5 Lenses

| Lens | Sharp Questions to Ask |
|---|---|
| **L1. First Principles & Inversion** | If we started from scratch today, what part of the current design would we *never* build? What single failure breaks this in 6 months? What if we cut the feature set in half? |
| **L2. 10x Leverage** | What instruction are we repeating to humans/agents that should be encoded as a script, lint, or generator? What manual check fails silently? |
| **L3. User Friction** | Where does the user pause, copy-paste, re-explain context, or double-check output? What takes 5 steps that should take 1? |
| **L4. Cross-Domain Transfer** | How do compilers (IR/passes/static checks), SRE (error budgets/canary/runbooks), games (fast feedback loops/juice), or aviation (checklists/black box) solve an analogous problem? |
| **L5. Devil's Advocate** | Which sacred constraint is actually self-imposed? What if the *opposite* architecture is simpler and stronger? |

## 2. Anti-Slop Kill Filter (Delete Any Idea Failing These)

1. **Vague verb test**: If the idea sounds like *"improve X"*, *"optimize Y"*, *"add AI/analytics/automation"* without naming the exact mechanism → **kill or sharpen**.
2. **Anchor test**: If it cannot cite a real repo file, user pain, or verified research finding → **kill or mark speculative**.
3. **Subtraction test**: Can the same outcome be achieved by removing or simplifying something instead of adding a new component? If yes, prefer the subtraction.
4. **Cheapest test**: Can we test the core bet in <=1 hour (script, mock, doc check)? If unclear, narrow the idea.

## 3. Diverse-Panel Subagent Brief (For High-Stakes Forks)

Run 2–3 fresh workers in parallel (`subagent-designer` + `model-routing` `diverse-panel` or `standard`) with **no visibility into each other's output**:

```text
Role: Ideation Specialist — <Assigned Lens(es)> (read-only)
Goal: Generate at most 3 non-obvious, anchored ideas for <problem>.
Anchor facts: <compact pointer list or context-handoff packet>
Constraints:
- Kill generic filler; every idea needs mechanism + anchor + main risk + cheapest test.
- Include at least 1 subtraction or inversion idea.
- Return <=20 lines.
```

## 4. Portfolio Output Card

- **[Quick Win | Big Bet | Wildcard] <Short punchy title>**
  - *Mechanism:* <exact change or lever>
  - *Anchor:* <real pain / file:line / verified insight>
  - *Payoff:* <what meaningfully improves>
  - *Risk / Cost:* <effort + how it could backfire>
  - *Cheapest test:* <1-line next step>

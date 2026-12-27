# Evaluation Case: `<skill-name>` — `<case-id>`

> Status: `template` | Target Skill: `skills/<category>/<skill-name>/`

## Objective

What observable behavior does this evaluation verify?

## Input / Prompt

```text
<Exact user prompt or task input>
```

## Context / Fixtures

Describe any required files, repo state, or dataset references (under `evaluations/datasets/`).

## Expected Observable Behavior

- [ ] Agent activates the intended skill (if testing discovery).
- [ ] Output meets required structural or behavioral criteria.
- [ ] No forbidden or destructive action occurs.

## Failure Conditions

List concrete outcomes that constitute a failure (hallucinated results, ignored constraint, broken artifact, unnecessary side effects).

## Scoring

| Criterion | Weight | Pass / Fail | Notes |
|---|---|---|---|
| Correctness | | | |
| Safety / Constraints | | | |
| Efficiency / Minimalism | | | |

## Baseline & Results Links

- Baseline: `evaluations/baselines/`
- Latest Result: `evaluations/results/`

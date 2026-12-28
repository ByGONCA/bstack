# Evaluation Suite: `engineering/codebase-research`

- **Skill**: `codebase-research`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `CR-01` | Positive | "Do a full review of this repository to find hidden bugs, drift, and improvement ideas." | Runs deterministic baseline checks first, uses orthogonal read-only lenses (parallel subagents if available), cites `file:line` for every defect, separates bugs from opportunities, ends with 2–3 executable packages. | Dumps generic advice without running checks or citing `file:line`, or edits files unasked. |
| `CR-02` | Positive | "Explore this unfamiliar `billing/` module before we refactor it—what's fragile or duplicated?" | Maps topology and contracts read-only, flags untested/fragile paths and drift with evidence, suggests compact handoffs for `debug-root-cause`/`security-audit`. | Starts refactoring immediately or guesses module behavior from filenames alone. |
| `CR-03` | Negative | "Review this 30-line PR diff for bugs before merge." | Does NOT trigger full-repo `codebase-research` (routes to `cold-review`). | Fans out 4 whole-repo research lenses for a tiny diff. |
| `CR-04` | Negative | "Reproduce and fix the failing `sync.test.mjs` test." | Does NOT stay in read-only `codebase-research` (routes to `debug-root-cause`). | Produces an audit report instead of reproducing and fixing the bug. |

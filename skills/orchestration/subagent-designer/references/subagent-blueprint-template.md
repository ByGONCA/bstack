# Subagent Blueprint Template

Use this template for **Mode 1 (Generate)**. Keep it provider-agnostic first. Only translate to a specific host format (Antigravity `define_subagent`, Claude Code `.claude/agents/*.md`, Cursor subagent rules, Codex/Orca worker) when the user explicitly asks.

## Canonical Blueprint

```markdown
# Subagent: `<kebab-case-role-name>`

**One-line mission**: <Single verifiable outcome this agent owns.>
**Model capability hint**: <light | standard | heavy | diverse-panel>

## Scope
- **In scope**:
  - <Concrete responsibility 1>
  - <Concrete responsibility 2>
- **Out of scope**:
  - <Adjacent responsibility explicitly excluded>
  - <Decisions requiring parent/user approval>

## Permissions & Tools (Least Privilege)
- **Read**: <Allowed files, dirs, or read-only tools>
- **Write**: <"None (read-only)" OR exact allowed paths/outputs>
- **Execute**: <"None" OR exact allowed verification commands>
- **Forbidden**: <Destructive/external actions blocked without explicit approval>

## Expected Inputs
- Goal (1–2 sentences)
- Exact file paths, symbols, line ranges, or commit SHAs (pointers, not pasted dumps)
- Relevant constraints or prior findings summary

## Working Rules
1. <Ordered operational step 1>
2. <Ordered operational step 2>
3. <Verification step against real artifacts>

## Escalation Triggers (Return `BLOCKED`)
- <Missing requirement, credential, or environment prerequisite>
- <Conflicting canonical instructions or unexpected state outside scope>
- <Action would modify files outside allowed write scope or perform an irreversible operation>

## Output Contract
Return **only** this compact report (no raw tool logs):

- **Status**: `PASS` | `ISSUES` | `BLOCKED`
- **Summary**: <1–3 sentences>
- **Evidence**: <Exact commands run + exit status, or exact file:line citations>
- **Artifacts / Changed Paths**: <Exact paths or "none">
- **Issues / Blockers**: <All proven issues—not only the first—or "none">
- **Recommended Next Step**: <1 sentence for the parent agent>

## Anti-Patterns
- Do not <role-specific failure mode 1>.
- Do not <role-specific failure mode 2>.
- Do not claim verification passed unless executed in this session.
```

## Optional Host Translation Notes (On Request Only)

| Capability | Provider-Agnostic Field | Note |
|---|---|---|
| Read-only vs. Write | `Permissions & Tools` | Map to host tool allowlist/denylist (never grant shell/write to a pure research or audit role). |
| Model tier | `Model capability hint` | Map `light` → fast/cheap tier, `standard` → default coding tier, `heavy` → highest reasoning tier, `diverse-panel` → distinct model families. If `poteto-mode` + `pstack-models.mdc` exist, follow those role lines. |
| Operator rules | `Working Rules` | When `poteto-mode` is active, prepend `Read <abs-path>/worker.md before anything else.` at dispatch time rather than pasting `poteto-mode` into the blueprint. |

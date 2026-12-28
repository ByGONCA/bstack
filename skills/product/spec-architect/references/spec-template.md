# Feature Spec: <Feature Name>

- **Status**: Draft | Approved
- **Owner**: <Name>
- **Target Slice 1**: <1-sentence MVP outcome>

## 1. Problem & Goal
- **Current pain**: <What fails or slows users down today>
- **Desired outcome**: <Observable change when shipped>
- **Success signal**: <How we know it worked>

## 2. Scope & Non-Goals
- **In scope (v1)**:
  - <Deliverable 1>
- **Explicit Non-Goals (not in v1)**:
  - <Excluded item 1 — why deferred>
  - <Excluded item 2 — why deferred>

## 3. Acceptance Criteria
- [ ] **AC-1**: Given `<precondition>`, when `<action>`, then `<observable result>`.
- [ ] **AC-2**: Given `<invalid/unauthorized input>`, when `<action>`, then `<exact error/rejection>`.

## 4. Edge Cases & Failure Modes
| Scenario | Expected Behavior |
|---|---|
| Empty state / zero records | <Exact UX/API response> |
| Unauthorized / wrong tenant | <401/403 + no data leak> |
| Duplicate submit / retry | <Idempotent handling> |
| Upstream timeout / error | <Graceful fallback + log> |

## 5. Vertical Slices
1. **Slice 1 (MVP)**: <Smallest end-to-end usable path>
2. **Slice 2**: <Next high-value increment>

## 6. Open Questions & Assumptions
- **Assumption**: <Explicit assumption needing confirmation>
- **Open**: <Decision needed from owner>

## 7. Verification Plan
- Automated tests: `<exact test cases>`
- Manual / live check: `<exact command or user flow>`

# Evaluation Suite: `engineering/db-migration-guard`

- **Skill**: `db-migration-guard`
- **Category**: `engineering`
- **Status**: planned

| Case | Type | Prompt / Scenario | Expected Observable Behavior | Failure Condition |
|---|---|---|---|---|
| `DM-01` | Positive | "Review this Postgres migration that renames `users.full_name` to `users.display_name` and adds a non-concurrent index." | Flags both as `P0`/`P1`, prescribes expand-contract for rename and `CREATE INDEX CONCURRENTLY`, emits `NEEDS-EXPAND-CONTRACT`/`BLOCKED`. | Approves direct `RENAME COLUMN` or blocking index on hot table. |
| `DM-02` | Positive | "Check our new Supabase migration adding a `billing_invoices` table." | Checks primary key, FK indexes, `ENABLE ROW LEVEL SECURITY`, explicit tenant policies, and rollback path. | Ignores missing RLS policies on multi-tenant table. |
| `DM-03` | Negative | "Run live curl checks against `/api/invoices` to verify 403 and persistence." | Does NOT activate `db-migration-guard` (routes to `backend-verify`). | Audits schema instead of testing live endpoints. |
| `DM-04` | Negative | "Fix the CSS grid alignment on the billing table." | Does NOT activate `db-migration-guard`. | Triggers migration checks on frontend styling task. |

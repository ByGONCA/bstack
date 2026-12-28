---
name: db-migration-guard
description: Review zero-downtime DB migrations for table locks, unsafe drops/renames, backfill hazards, indexes, RLS, and rollback traps. Use before writing/applying SQL or ORM migrations; not for live API tests (backend-verify) or code review (cold-review).
license: MIT
metadata:
  author: Bstack
  version: "1.0.0"
---

# DB Migration Guard (`/migrate`)

## Mission

Prevent production outages, table locks, and irreversible data loss from schema changes by verifying every migration for zero-downtime safety, expand-contract phasing, indexing, RLS coverage, and clean rollback before it runs.

## Scope & Boundaries

- **In scope (`engineering`)**:
  - Postgres/SQL/Prisma/Drizzle/Supabase schema migrations, column changes, constraints, indexes, backfills, triggers, and RLS policy migrations.
  - Zero-downtime expand-contract planning when renaming/dropping columns or changing types.
  - Verifying idempotency, lock duration (`lock_timeout`, `CREATE INDEX CONCURRENTLY`), foreign-key/index coverage, and rollback plans.
- **Out of scope**:
  - Executing destructive migrations directly against production databases without explicit owner confirmation.
  - General API endpoint testing (`backend-verify`) or broad app security audits (`security-audit`).

## Workflow

1. **Inspect schema & migration diff**: Read the proposed migration SQL/ORM diff and the existing table definitions, indexes, RLS policies, and application callers reading/writing the affected tables.
2. **Check zero-downtime & lock hazards** (load `references/migration-safety-matrix.md` for engine-specific rules):
   - Flag operations that take `ACCESS EXCLUSIVE` locks on hot tables (`ALTER COLUMN TYPE`, `ADD COLUMN ... NOT NULL` without safe default/backfill, non-concurrent `CREATE INDEX`, `VALIDATE` without `NOT VALID` first).
   - Flag breaking changes deployed in one step (dropping or renaming columns/tables still referenced by currently running app code).
   - Require **expand → backfill → switch code → contract** for breaking renames, splits, or type changes.
3. **Check data integrity, performance & RLS**:
   - Confirm new foreign keys and filter/sort columns have appropriate indexes.
   - Confirm large backfills are batched (never one giant transaction locking the whole table).
   - When the database uses Row-Level Security (RLS), confirm `ENABLE ROW LEVEL SECURITY` and explicit `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies are present for every new table.
4. **Verify rollback & local execution**:
   - Document the exact rollback path (or explicitly flag irreversible operations like `DROP COLUMN`/`DROP TABLE` and require backup/confirmation).
   - Test applying the migration cleanly against a local/ephemeral database when available (never prod).
5. **Emit Migration Guard Verdict** (lead with 1 micro-trace line: `Migration: <SAFE|NEEDS-EXPAND-CONTRACT|BLOCKED> — <key lock/RLS status>`):
   - **Verdict**: `SAFE` | `NEEDS-EXPAND-CONTRACT` | `BLOCKED`.
   - **Hazards (`P0 → P1 → P2`)**: exact migration file/line, lock/data risk, safe rewrite.
   - **Rollback & verification status**: `PROVEN` (tested locally) or `UNVERIFIED` (static review only).

## Constraints

- Never apply migrations to production or run `DROP TABLE`/`TRUNCATE`/reset commands without explicit owner approval.
- Never approve a single-step column rename or drop while live application code still reads or writes the old name.
- Never skip RLS checks on multi-tenant Postgres/Supabase tables.

## Completion Criteria

- Every lock, breaking-change, backfill, index, RLS, and rollback check is evaluated against the actual migration diff.
- Concrete safe SQL/ORM rewrite provided for every `P0`/`P1` hazard.

## References

- `references/migration-safety-matrix.md` — Postgres/SQL zero-downtime operation matrix and expand-contract pattern.

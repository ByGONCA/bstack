# Migration Safety Matrix (Postgres / SQL Reference)

## High-Risk Operations & Safe Alternatives

| Operation | Risk | Zero-Downtime Alternative |
|---|---|---|
| `CREATE INDEX idx ON tbl(col)` | Blocks writes (`SHARE` lock) on table | `CREATE INDEX CONCURRENTLY idx ON tbl(col)` (outside transaction block) |
| `ADD COLUMN c type NOT NULL` (no default) | Fails on non-empty table or rewrites table | Add nullable column → batched backfill → `ADD CONSTRAINT ... CHECK (c IS NOT NULL) NOT VALID` → `VALIDATE CONSTRAINT` |
| `ALTER COLUMN c TYPE ...` | Full table rewrite + `ACCESS EXCLUSIVE` lock | Expand-contract: add new column → dual-write + backfill → switch reads → drop old column in later release |
| `RENAME COLUMN` / `DROP COLUMN` | Breaks running app instances immediately | Stop reading/writing old column in Release N → drop column in Release N+1 |
| `ADD FOREIGN KEY` | Blocks writes while scanning parent/child | `ADD CONSTRAINT fk FOREIGN KEY (...) NOT VALID` → `VALIDATE CONSTRAINT fk` |
| Giant single-query backfill (`UPDATE tbl SET ...`) | Long row locks, WAL bloat, replication lag | Chunked batches (e.g., 1k–10k rows by PK range) with short transactions |

## Lock & Safety Hygiene
- Set defensive `SET lock_timeout = '5s';` and `SET statement_timeout = '30s';` where supported so migrations fail fast instead of queueing all app traffic behind a blocked lock.
- On multi-tenant / Supabase tables, verify `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` plus explicit policies and indexes on columns referenced in RLS predicates (e.g., `org_id`, `user_id`).
- Ensure every migration is tested against an ephemeral/local DB (up + idempotency/rollback check) before production rollout.

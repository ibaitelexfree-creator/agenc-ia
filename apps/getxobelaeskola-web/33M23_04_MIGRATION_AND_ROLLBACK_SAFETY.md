# 33M23_04 — MIGRATION AND ROLLBACK SAFETY

**Phase:** 33M-23 (STRICT READ-ONLY)

- **Transaction & Locking:** Wrapped in `BEGIN; ... COMMIT;`. Adding columns with `DEFAULT` values in PostgreSQL 15.20 is metadata-only (no table rewrite, brief `ACCESS EXCLUSIVE` lock).
- **Idempotency:** `ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` are idempotent.
- **Partial Failure:** Single transaction ensures all-or-nothing atomicity.
- **Rollback Safety:** `DROP COLUMN` is destructive if post-migration data is written. Safer recovery: restore from a pre-migration `pg_dump` or `profiles_leaderboard_backup_33m8` rather than dropping columns if data has been written.

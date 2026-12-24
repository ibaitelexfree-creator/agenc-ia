# 33M22_02 — DATABASE MIGRATION HISTORY

**Phase:** 33M-22 (STRICT READ-ONLY)

- **Query:** `SELECT table_schema, table_name FROM information_schema.tables WHERE table_name LIKE '%migration%';` → **0 rows**.
- **Query:** `SELECT version, name FROM supabase_migrations.schema_migrations ...` → `ERROR: relation "supabase_migrations.schema_migrations" does not exist`.
- **Root Cause:** **A (Migration never applied) & D (Different database initialization baseline)**. `getxo_sec_test` was initialized from a minimal baseline schema without running the repository's `supabase/migrations/` history.

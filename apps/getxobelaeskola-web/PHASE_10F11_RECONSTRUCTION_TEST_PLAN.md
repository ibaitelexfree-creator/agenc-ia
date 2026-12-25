# PHASE 10F-11 — RECONSTRUCTION TEST PLAN

1. Start isolated local Docker + `supabase start`.
2. Run `supabase db reset` and capture any duplicate-version or SQL errors.
3. Query `information_schema.tables`, `pg_proc`, `pg_policies`, and `storage.buckets` to verify actual created objects.

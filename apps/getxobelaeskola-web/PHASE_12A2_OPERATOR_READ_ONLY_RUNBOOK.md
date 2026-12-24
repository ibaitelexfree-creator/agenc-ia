# PHASE 12A.2 — OPERATOR READ-ONLY RUNBOOK

Execute in **Supabase Dashboard -> SQL Editor** for project `xbledhifomblirxurtyv` (read-only `SELECT`s only; never share passwords/keys):

```sql
-- 1. Tables & RLS status
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname IN ('public', 'storage')
ORDER BY schemaname, tablename;

-- 2. Approximate row counts
SELECT schemaname, relname AS table_name, n_live_tup AS approx_rows
FROM pg_stat_user_tables
ORDER BY schemaname, relname;

-- 3. Rental tables columns & types
SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('servicios_alquiler', 'reservas_alquiler')
ORDER BY table_name, ordinal_position;

-- 4. RLS policies
SELECT schemaname, tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname IN ('public', 'storage')
ORDER BY schemaname, tablename, policyname;

-- 5. Storage buckets (no objects/files)
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
ORDER BY name;
```

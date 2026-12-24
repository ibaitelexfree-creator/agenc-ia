# PHASE 11C — OPERATOR SCHEMA EXPORT RUNBOOK

1. **Verify Target Project:** Confirm the Supabase project ref is the isolated DEVELOP/staging project and **NOT** production (`xbledhifomblirxurtyv`).
2. **Export DDL Only (No Customer Data):**
   - `supabase db dump --schema public --schema auth --file develop_schema_only.sql` (or `pg_dump --schema-only --no-owner --no-privileges -n public -n auth`).
3. **Preserve:** RLS policies (`ENABLE ROW LEVEL SECURITY`, `CREATE POLICY`), functions, triggers, extensions, and custom types.
4. **Validate:** Confirm `CREATE TABLE public.servicios_alquiler` and `CREATE TABLE public.reservas_alquiler` are present and no `INSERT INTO` customer data exists.
5. **Transfer:** Place the sanitized DDL file in a non-tracked scratch location for Phase 11D.

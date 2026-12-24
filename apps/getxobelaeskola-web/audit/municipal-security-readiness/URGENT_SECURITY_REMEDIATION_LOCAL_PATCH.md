# URGENT SECURITY REMEDIATION — LOCAL PATCH

**File:** `apps/getxobelaeskola-web/supabase/migrations/20261224000000_urgent_production_security_remediation.sql`  
**Status:** Created locally on `develop`. **NOT applied to any remote database.**

## Summary of Changes
1. Enables RLS on `public.experiencias`, `public.indexing_log` (guarded by `to_regclass`), and `public.intentos_evaluacion`.
2. Revokes `anon` write privileges on `public.experiencias` and `public.intentos_evaluacion`, and revokes all `anon`/`authenticated` privileges on `public.indexing_log`.
3. Recreates idempotent least-privilege policies for `public.experiencias` and `public.intentos_evaluacion`.
4. Dynamically pins `SET search_path = pg_catalog, public` and revokes `PUBLIC, anon` `EXECUTE` on the 8 `SECURITY DEFINER` functions in `public`.

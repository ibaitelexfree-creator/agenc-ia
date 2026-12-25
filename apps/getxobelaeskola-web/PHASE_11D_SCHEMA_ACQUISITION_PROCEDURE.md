# PHASE 11D — AUTHORITATIVE SCHEMA ACQUISITION PROCEDURE

1. Operator confirms target Supabase project is isolated DEVELOP/staging (NOT production `xbledhifomblirxurtyv`).
2. Export DDL only (`public` + `auth` schemas, no customer data):
   `supabase db dump --schema public --schema auth --file develop_schema_only.sql`
3. Transfer sanitized DDL file to a non-tracked scratch path for Phase 11D validation.

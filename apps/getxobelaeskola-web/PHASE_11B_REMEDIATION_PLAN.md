# PHASE 11B — REMEDIATION PLAN

1. **Export Authoritative Schema:** Operator must export the complete `public` + `auth` schema structure (DDL only, no data) from the isolated DEVELOP/staging Supabase project via `supabase db dump --schema public` or `pg_dump --schema-only`.
2. **Reconcile Migrations:** Merge missing base table DDL (`servicios_alquiler`, `reservas_alquiler`) and deduplicate timestamp prefixes in a clean working copy.
3. **Bootstrap & Run RLS Suite:** Start a disposable `postgres:15-alpine` (or Supabase CLI local) container, apply the reconciled schema, and run `mission08_rls_and_rpc_security.sql`.

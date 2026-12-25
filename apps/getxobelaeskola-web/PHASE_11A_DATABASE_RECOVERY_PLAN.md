# PHASE 11A — DATABASE RECOVERY PLAN

1. **Backup:** Snapshot/backup any existing DEVELOP database before schema changes.
2. **Authoritative Schema:** Export clean schema from isolated DEVELOP/staging or reconcile `20260217210508_remote_schema.sql` with missing base tables (`servicios_alquiler`, `reservas_alquiler`).
3. **Deduplicate Timestamps:** Assign unique sequential timestamps to duplicate migration prefixes.
4. **Verify RLS:** Execute `supabase/tests/mission08_rls_and_rpc_security.sql` against an isolated PostgreSQL 15+ instance.
5. **Gate:** Do not deploy DEVELOP until `.env.develop` is provisioned and RLS tests pass on real PostgreSQL.

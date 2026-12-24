# PHASE 14 — DELIVERABLE E: DATABASE BLOCKER ANALYSIS

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Current Blocker Summary
`supabase/tests/mission08_rls_and_rpc_security.sql` cannot be executed in the current local Windows sandbox because:
1. **No Live PostgreSQL / Supabase Instance:** No local PostgreSQL daemon or isolated Supabase DEVELOP project is running/connected.
2. **Missing Authoritative DDL for Rental Tables:** `servicios_alquiler` and `reservas_alquiler` lack local migration DDL (referenced only in TypeScript and remote catalog).
3. **Unreconciled Migration History:** 116 SQL migration files exist locally, alongside `20260401000000_security_remediation_rls.sql`, `20260401000001_security_remediation_rpc_and_integrity.sql`, and `20260402000000_mission13_db_remediation.sql`, which must not be modified or run against production without authorization.

## 2. Exact Requirements to Unblock
1. **DDL-Only Schema Export:** Obtain a DDL-only (`pg_dump --schema-only`, zero PII/rows) export from an authorized non-production or read-only catalog source, including `auth.users` stubs, `anon`/`authenticated`/`service_role` roles, `servicios_alquiler`, and `reservas_alquiler`.
2. **Disposable Isolated PostgreSQL 15:** Spin up `postgres:15-alpine` (cached in Docker) with the authoritative DDL loaded.
3. **Execute `mission08_rls_and_rpc_security.sql`:** Run unmodified against the isolated container, testing:
   - RLS enabled on `experiencias`, `indexing_log`, `intentos_evaluacion`.
   - Revocation of `TRUNCATE` and excessive `anon`/`authenticated` grants.
   - Replacement of `newsletters` / `newsletter_subscriptions` public `ALL` policies.
   - `SECURITY DEFINER` RPCs (`add_xp`, `evaluar_habilidades`, `merge_respuestas_autosave`, `registrar_actividad_alumno`, `verificar_desbloqueos_dependencias`) enforcing `auth.uid()` and `SET search_path` without breaking internal triggers.

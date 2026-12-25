# URGENT SECURITY REMEDIATION — TEST RESULTS

**Date:** 2026-12-24  
**Branch:** `develop`

---

## 1. Vitest Results
- **Command:** `npx vitest run src/lib/security/urgent-production-remediation.test.ts`
- **Result:** **4/4 passed** (exit code `0`).

## 2. Real PostgreSQL RLS & ACL Authorization Results
- **Environment:** Disposable isolated container `getxo-rls-auth-test` (`postgres:17-alpine`, database `rls_test`, `127.0.0.1:55434:5432`). Removed after test.
- **Command:** `docker exec -i getxo-rls-auth-test psql -U postgres -d rls_test -v ON_ERROR_STOP=1`
- **Exit Code:** `0`
- **Verified Assertions:**
  - `has_table_privilege('anon', 'public.intentos_evaluacion', 'SELECT')` = `false`
  - `has_table_privilege('authenticated', 'public.intentos_evaluacion', 'DELETE')` = `false`
  - `has_table_privilege('authenticated', 'public.indexing_log', 'SELECT')` = `false`
  - `has_table_privilege('service_role', 'public.indexing_log', 'INSERT')` = `true`
  - `anon` on `public.experiencias`: sees `1` row (`activo = true AND visible = true`).
  - `authenticated` (User A) on `public.intentos_evaluacion`: sees `1` row (own row only).
  - `authenticated` (Staff `admin`) on `public.experiencias` / `public.intentos_evaluacion`: sees `3` / `2` rows.

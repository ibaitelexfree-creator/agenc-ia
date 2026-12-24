# URGENT SECURITY REMEDIATION — MASTER HANDOVER (HARDENED)

**Target Production Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24  
**Branch:** `develop`  
**Remote State:** **NO REMOTE DATABASE, SECRET, GITHUB, VPS, DOCKER INFRASTRUCTURE OR DEPLOYMENT CHANGES WERE EXECUTED.**

---

## 1. Corrections Applied

1. **`PUBLIC` & `authenticated` ACLs:** Explicit `REVOKE ALL ON ... FROM PUBLIC, anon, authenticated;` on `experiencias`, `indexing_log`, and `intentos_evaluacion`, followed by least-privilege `GRANT`s (no `DELETE` on `intentos_evaluacion` for `authenticated`; `service_role` preserved).
2. **`SECURITY DEFINER` Fail-Closed:** Added `fn_count = 0` / `fn_count > 1` `RAISE EXCEPTION` guards for all 8 functions, pinned `search_path = pg_catalog, public`, revoked `PUBLIC`/`anon` `EXECUTE`, and restricted `handle_new_user` to `service_role`.
3. **Rollback:** Capture pre-change ACLs/policies/function settings before applying; revert via exact inverse `GRANT`/`REVOKE`/`DROP POLICY` statements without disabling RLS unless explicitly authorized in an emergency.

---

## 2. Test Evidence

- **Vitest:** `4/4 passed` (`npx vitest run src/lib/security/urgent-production-remediation.test.ts`).
- **PostgreSQL 17 RLS/ACL:** `EXIT: 0` in disposable `getxo-rls-auth-test` (all ACL and multi-role `anon`/student/staff RLS assertions passed; container removed).

---

## 3. Next Action

Ready for separate human review of `supabase/migrations/20261224000000_urgent_production_security_remediation.sql` and the rollout plan.

# PHASE 30 — CERTIFICATES AND ACHIEVEMENTS RLS

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** **APPLIED & VERIFIED**

## 1. Execution
Executed `phase30_op4_certificados_logros_rls.sql`:
- Enabled RLS on `public.certificados` and `public.logros_alumno`.
- Re-verified `REVOKE ALL ON FUNCTION public.add_xp(UUID, INT) FROM PUBLIC, anon, authenticated; GRANT EXECUTE ... TO service_role;`.
- Hardened `search_path = public, pg_temp` on `add_xp`, `award_xp_on_completion`, `award_xp_on_achievement`.

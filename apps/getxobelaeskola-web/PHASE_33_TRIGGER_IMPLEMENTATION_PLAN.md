# PHASE 33 — TRIGGER IMPLEMENTATION PLAN (NOT EXECUTED)

**Date:** 2026-12-22

1. **Authorization:** Obtain explicit operator authorization for Option C (`CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()`), separate from G1–G5.
2. **Execution:** Apply Option C on `getxo-sec-test` inside `BEGIN ... COMMIT` (after backing up current definition).
3. **Validation:** Run `UPDATE public.profiles` tests (`authenticated` own `nombre` PASS, own `rol`/`xp`/`total_xp` DENIED `42501`, `service_role` PASS).
4. **Regression:** Verify `trg_prevent_profile_privilege_escalation` enabled (`O`) and `search_path = public, pg_temp`.

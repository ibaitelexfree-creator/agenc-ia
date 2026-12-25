# PHASE 33 — FINAL PROFILES UPDATE AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** Read-Only Audit Complete

## 1. `src/app/api/academy/leaderboard/settings/route.ts` (L29–33)
- Uses `createClient()` (`authenticated` session, no `service_role`).
- Executes `.from('profiles').update({ leaderboard_visibility: visibility }).eq('id', user.id)`.
- Protected by RLS `Actualizar perfil propio` (`FOR UPDATE USING (auth.uid() = id)`) and trigger `trg_prevent_profile_privilege_escalation` (blocks non-admin changes to `rol`, `tenant_id`, `xp`, `total_xp`).
- **Decision:** `profiles SELECT` is required for Mission 08; `profiles UPDATE` is NOT required for Mission 08 and is deferred.

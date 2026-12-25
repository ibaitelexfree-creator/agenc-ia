# PHASE 33 — TRIGGER DEFECT COMPLETE HANDOVER

**Mission:** Phase 33 — Trigger Defect Investigation & Remediation Design  
**Date:** 2026-12-22  
**Execution Mode:** STRICT READ-ONLY  
**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Git Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)

---

## 1. PHASE 33 — TRIGGER ROOT CAUSE ANALYSIS
- `public.profiles` has columns `id, nombre, apellidos, telefono, avatar_url, rol, created_at, updated_at, xp, total_xp` (`tenant_id` is absent).
- `prevent_profile_privilege_escalation()` references `OLD.tenant_id` and `NEW.tenant_id`, causing non-service-role `UPDATE`s to fail at runtime.

## 2. PHASE 33 — PROFILES UPDATE PATH IMPACT
- `src/app/api/academy/leaderboard/settings/route.ts` (L29–33) uses `authenticated` session; `src/app/api/admin/update-profile/route.ts` uses `service_role`.

## 3. PHASE 33 — TRIGGER SECURITY REVIEW
- `SECURITY DEFINER`, `search_path = 'public', 'pg_temp'`, protects `rol`, `xp`, `total_xp`.

## 4. PHASE 33 — TRIGGER REMEDIATION DESIGN (NOT EXECUTED)
- Option C: Replace `prevent_profile_privilege_escalation()` with schema-compatible version removing `tenant_id` while preserving `rol`, `xp`, `total_xp` checks.

## 5. PHASE 33 — TRIGGER FUTURE TEST PLAN (NOT EXECUTED)
- Covers ordinary `authenticated`, `admin`, `service_role`, and `anon` `UPDATE` scenarios inside `BEGIN ... ROLLBACK`.

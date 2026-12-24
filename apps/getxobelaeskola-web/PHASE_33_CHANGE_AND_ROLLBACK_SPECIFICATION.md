# PHASE 33 — CHANGE AND ROLLBACK SPECIFICATION

**Date:** 2026-12-22

- **Option C Rollback:** Restore original `prevent_profile_privilege_escalation()` definition from `20260402000000_mission13_db_remediation.sql`.
- **Leaderboard Migration Rollback:** `DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno; DROP FUNCTION IF EXISTS public.update_modules_completed(); ALTER TABLE public.profiles DROP COLUMN IF EXISTS modules_completed, DROP COLUMN IF EXISTS leaderboard_visibility;`
- **G1–G5:** Remain separate and unauthorized.

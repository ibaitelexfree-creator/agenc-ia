# PHASE 29 — PHASE 16 REMEDIATION RECOVERY

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** **APPLIED** (for all existing tables/functions; `certificados`/`logros_alumno` guarded)

## 1. Recovery Script
Executed standalone idempotent recovery script (`phase29_phase16_recovery.sql`) without modifying original migration files:
- `20260401000000`: Applied `session_edits` policy, `profiles` policy check, `esquema_cursos` `security_invoker` check.
- `20260401000001`: Revoked `PUBLIC, anon, authenticated` on `public.add_xp(UUID, INT)`, granted to `service_role`, set `search_path = public, pg_temp`, added `chk_profiles_xp_non_negative` and `idx_inscripciones_stripe_session_unique`.
- `20260402000000`: Enabled RLS on `public.progreso_alumno`; guarded `certificados` and `logros_alumno` (not yet present).

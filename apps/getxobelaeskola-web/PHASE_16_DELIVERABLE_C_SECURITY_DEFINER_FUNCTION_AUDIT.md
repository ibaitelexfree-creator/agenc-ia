# PHASE 16 — DELIVERABLE C: SECURITY DEFINER FUNCTION AUDIT

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Audited `SECURITY DEFINER` Functions
| Function | Risk | Required Hardening |
|---|---|---|
| `add_xp(p_user_id, p_amount)` | Accepts arbitrary `p_user_id` & `p_amount`; `EXECUTE` granted to `anon`/`authenticated` | Revoke `anon`/`PUBLIC`; require `auth.uid() = p_user_id` (or `service_role`/internal trigger) & bound `p_amount`; `SET search_path = public, pg_temp` |
| `merge_respuestas_autosave(p_intento_id, p_alumno_id, ...)` | No `auth.uid() = p_alumno_id` check | Enforce `auth.uid() = p_alumno_id`; revoke `anon`; `SET search_path = public, pg_temp` |
| `evaluar_habilidades(p_alumno_id)` | Accepts arbitrary `p_alumno_id` | Enforce `auth.uid() = p_alumno_id` or `es_staff()`; revoke `anon`; `SET search_path = public, pg_temp` |
| `registrar_actividad_alumno(p_alumno_id)` | Accepts arbitrary `p_alumno_id`; called by browser `ActivityTracker.tsx` | Keep `authenticated` `EXECUTE`, enforce `auth.uid() = p_alumno_id`; revoke `anon`; `SET search_path = public, pg_temp` |
| `verificar_desbloqueos_dependencias(p_alumno_id)` | Accepts arbitrary `p_alumno_id` | Enforce `auth.uid() = p_alumno_id` or trigger/staff context; `SET search_path = public, pg_temp` |
| `completar_desafio_diario` | Uses `auth.uid()`, calls `add_xp` | Validate challenge rules & idempotency; `SET search_path = public, pg_temp` |
| `es_staff()` | Authorization helper | `SET search_path = public, pg_temp`; handle null `auth.uid()` safely |

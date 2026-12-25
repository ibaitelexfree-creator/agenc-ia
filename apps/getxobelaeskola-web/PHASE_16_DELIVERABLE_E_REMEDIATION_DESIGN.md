# PHASE 16 — DELIVERABLE E: REMEDIATION DESIGN

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Least-Privilege Design
1. **Schema & Table Grants:** Revoke `TRUNCATE` from `PUBLIC, anon, authenticated` across `public` schema. Revoke `anon` write privileges on all PII/financial tables.
2. **RLS Enablement:** Enable RLS on `experiencias`, `indexing_log`, `intentos_evaluacion`.
3. **Newsletter Policies:** Replace `USING (true)` `ALL` policies on `newsletters` and `newsletter_subscriptions` with staff-only management and insert-only public subscription.
4. **RPC Hardening:** Enforce `auth.uid() = p_alumno_id` (or `service_role` / `es_staff()`) in `add_xp`, `merge_respuestas_autosave`, `evaluar_habilidades`, `registrar_actividad_alumno`, and `verificar_desbloqueos_dependencias`, and set `SET search_path = public, pg_temp` on all `SECURITY DEFINER` functions.

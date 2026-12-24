# PHASE 16 — DELIVERABLE F: MIGRATION ENGINEERING

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Date:** 2026-12-20  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

---

## 1. Existing Migrations Preserved
- `supabase/migrations/20260401000000_security_remediation_rls.sql` (untouched)
- `supabase/migrations/20260401000001_security_remediation_rpc_and_integrity.sql` (untouched)
- `supabase/migrations/20260402000000_mission13_db_remediation.sql` (untouched)

## 2. Blocked Migration Specification (Phase 16 Candidate)
Per Section 9, no new DDL migration is applied or invented while the authoritative schema for `servicios_alquiler` / `reservas_alquiler` and a live PostgreSQL instance are unavailable. Once unblocked, the next versioned migration must:
1. `REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;`
2. `ALTER TABLE public.experiencias ENABLE ROW LEVEL SECURITY;`, `public.indexing_log`, `public.intentos_evaluacion` with least-privilege policies.
3. Replace `newsletters` and `newsletter_subscriptions` `USING (true)` `ALL` policies.
4. Harden `add_xp`, `merge_respuestas_autosave`, `evaluar_habilidades`, `registrar_actividad_alumno`, and `verificar_desbloqueos_dependencias` with `auth.uid()` checks and `SET search_path = public, pg_temp`.

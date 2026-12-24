# PHASE 29 — DATABASE STATE AND PARTIAL EXECUTION FORENSICS

**Project:** Getxo Bela Eskola  
**Branch:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** Read-Only Forensic Audit Complete (No DB writes performed)

---

## 1. Environment & Container Verification

- **Container:** `getxo-sec-test` (`Up 39 hours`, `127.0.0.1:54322->5432/tcp`)
- **Database:** `getxo_sec_test` (PostgreSQL 15.20)
- **Public Tables Present (15):** `categorias`, `cursos`, `ediciones_curso`, `embarcaciones`, `inscripciones`, `instructores`, `legal_consents`, `mensajes_contacto`, `processed_webhook_events`, `profiles`, `sesion_asistentes`, `sesiones`, `session_edits`, `stripe_audit_logs`, `subscriptions`.
- **Auth Schema (`auth.users`):** `id`, `email`, `encrypted_password`, `email_confirmed_at`, `created_at`, `updated_at`. **Missing:** `raw_user_meta_data JSONB`.
- **Auth Functions:** `auth.jwt()`, `auth.uid()`, `auth.role()` (`COALESCE(NULLIF(auth.jwt() ->> 'role', ''), current_user::text)`).

---

## 2. Migration Reconciliation Table

| SQL Migration | Expected Objects | Actual Objects in `getxo_sec_test` | Status | Required Action |
|---|---|---|---|---|
| `supabase/schema.sql` | 9 core tables, `handle_new_user()`, `on_auth_user_created` | All 9 tables, `handle_new_user()`, trigger present | **FULLY APPLIED** | None |
| `20240101000022_legal_consents.sql` | `legal_consents` | `legal_consents` present | **FULLY APPLIED** | None |
| `20240101000037_stripe_audit_logs.sql` | `stripe_audit_logs` | `stripe_audit_logs` present | **FULLY APPLIED** | None |
| `20240101000050_stripe_webhooks_idempotency.sql` | `processed_webhook_events`, `subscriptions`, RPCs | Tables & RPCs present | **FULLY APPLIED** | None |
| `20240101000047_instructores_y_sesiones.sql` | `instructores`, `sesiones` | Both present | **FULLY APPLIED** | None |
| `20240101000049_sesion_asistentes.sql` | `sesion_asistentes` | Present | **FULLY APPLIED** | None |
| `20240101000053_session_edits_audit.sql` | `session_edits` | Present | **FULLY APPLIED** | None |
| `20260401000000_security_remediation_rls.sql` | Policies on `processed_webhook_events`, `subscriptions`, `stripe_audit_logs`, `legal_consents`, `session_edits`, `profiles`, view `esquema_cursos` | Policies on `processed_webhook_events`, `subscriptions`, `stripe_audit_logs`, `legal_consents` applied; **failed** on `session_edits` (first run: `auth.role()` missing) and re-run failed on non-idempotent `CREATE POLICY "Admins can view stripe_audit_logs"` | **PARTIALLY APPLIED** | Idempotent recovery script for remaining statements (`session_edits`, `profiles`, `esquema_cursos`) |
| `20260401000001_security_remediation_rpc_and_integrity.sql` | `add_xp` revoke/grant, `confirm_*` revoke/grant, `registrar_curso_gratuito`, `search_path` hardening, constraints | **Failed** at line 11 (`add_xp(UUID, INT)` does not exist) | **FAILED** | Resolve `add_xp` dependency (`20240101000030_gamification_xp.sql`), then execute recovery |
| `20260402000000_mission13_db_remediation.sql` | `trg_prevent_profile_privilege_escalation`, `confirm_*` revokes, `enroll_student_atomic`, `certificados` RLS, etc. | `prevent_profile_privilege_escalation()`, `confirm_*` `search_path`, `registrar_curso_gratuito` applied; **failed** at `public.certificados` | **PARTIALLY APPLIED** | Resolve `certificados` dependency (`20240101000002_academia_fase2_progreso.sql`), then execute idempotent recovery |
| `20240101000002_academia_fase2_progreso.sql` | `progreso_alumno`, `logros`, `logros_alumno`, `certificados` | None present | **NOT EXECUTED** | Required before `20240101000030` and `20260402000000` |
| `20240101000030_gamification_xp.sql` | `profiles.xp`, `profiles.total_xp`, `add_xp(uuid, int)`, triggers on `progreso_alumno` & `logros_alumno` | None present | **NOT EXECUTED** | Execute after `20240101000002` |
| `20240101000009_motor_certificados.sql` | `calcular_nota_final_curso`, `emitir_certificado`, `trigger_emision_certificado_automatico` | None present | **NOT EXECUTED** | Optional/dependent on `20240101000002` (requires `intentos_evaluacion`, `evaluaciones`, `modulos`, etc. if executed) |
| `mission08_rls_and_rpc_security.sql` | Runtime RLS & RPC test suite | Stopped at Setup (`auth.users.raw_user_meta_data` missing) | **BLOCKED** | Add `raw_user_meta_data JSONB` to `auth.users`, complete Phase 16 recovery, then run eligible non-rental tests |

---

## 3. Key Findings

1. **`public.certificados`, `public.progreso_alumno`, `public.logros`, and `public.logros_alumno` are defined in `20240101000002_academia_fase2_progreso.sql`**, NOT in `20240101000009_motor_certificados.sql`.
2. **`20240101000030_gamification_xp.sql`** defines `public.add_xp(UUID, INT)` and creates triggers on `public.progreso_alumno` and `public.logros_alumno`, so it depends on `20240101000002_academia_fase2_progreso.sql`.
3. **`auth.users`** in `getxo_sec_test` is missing `raw_user_meta_data JSONB`, which `public.handle_new_user()` reads on `INSERT INTO auth.users`.
4. **`auth.role()`** is already present in `getxo_sec_test` (`COALESCE(NULLIF(auth.jwt() ->> 'role', ''), current_user::text)`).

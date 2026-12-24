# PHASE 29 — SECURITY REGRESSION AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** **PASS**

## 1. Verification Results
- **Public Tables with RLS Enabled:** 16 / 16 (`categorias`, `cursos`, `ediciones_curso`, `embarcaciones`, `inscripciones`, `instructores`, `legal_consents`, `mensajes_contacto`, `processed_webhook_events`, `profiles`, `progreso_alumno`, `sesion_asistentes`, `sesiones`, `session_edits`, `stripe_audit_logs`, `subscriptions`).
- **SECURITY DEFINER Functions:** `add_xp`, `confirm_course_enrollment`, `confirm_rental_booking`, `enroll_student_atomic`, `prevent_profile_privilege_escalation` all have `search_path=public, pg_temp`.
- No excessive grants or unexpected role memberships introduced.

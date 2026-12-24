# PHASE 24 — RLS & RPC TEST REQUIREMENTS

**Mission:** Phase 24 — PostgreSQL Baseline Schema Forensic Analysis & Preparation  
**Source:** `supabase/tests/mission08_rls_and_rpc_security.sql` (324 lines)

---

## 1. Required Roles & Auth Primitives

- Roles: `anon`, `authenticated` (and `service_role` for admin/M2M).
- Auth objects: `auth.users`, `auth.uid()`, `auth.jwt()`, `request.jwt.claims` GUC.

---

## 2. Required Tables

Verified directly from `supabase/tests/mission08_rls_and_rpc_security.sql`:

| Table | Operations Tested |
|---|---|
| `auth.users` | `INSERT` test users (`id, email, encrypted_password, email_confirmed_at, created_at, updated_at`) |
| `public.profiles` | `INSERT` (`id, email, nombre, rol`), `SELECT` (anon blocked, student reads own only) |
| `public.subscriptions` | `INSERT` (`id, user_id, stripe_subscription_id, status`), `SELECT` (anon blocked, student reads own only) |
| `public.cursos` | `INSERT` (`id, nombre_es, precio`) |
| `public.processed_webhook_events` | `SELECT` (anon blocked) |
| `public.stripe_audit_logs` | `SELECT` (anon, student, instructor blocked; admin allowed) |
| `public.legal_consents` | `INSERT` (`user_id, consent_type, version`) (anon blocked, student own only) |
| `public.session_edits` | `INSERT` (`session_id, edited_by, changes`) (anon, student blocked; instructor & admin allowed) |
| `public.inscripciones` | `SELECT` (`perfil_id, curso_id`) (cross-user/tenant isolation & idempotency count) |

---

## 3. Required RPC Functions

| Function | Signature / Call in `mission08` | Expected Behavior |
|---|---|---|
| `public.add_xp(uuid, int)` | `PERFORM public.add_xp('...', 100)` | Blocked (`insufficient_privilege`) for `anon` and `authenticated` |
| `public.confirm_course_enrollment(uuid, uuid, text, int)` | `PERFORM public.confirm_course_enrollment(...)` | Blocked (`insufficient_privilege` or `undefined_function`) for `anon` and `authenticated` |
| `public.confirm_rental_booking(uuid, uuid, text, int)` | `PERFORM public.confirm_rental_booking(...)` | Blocked (`insufficient_privilege` or `undefined_function`) for `anon` |
| `public.registrar_curso_gratuito(uuid)` | `v_res := public.registrar_curso_gratuito(...)` | Rejects paid courses; idempotent on free courses (`already_enrolled = true`) |

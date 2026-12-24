# PHASE 11C — RLS TEST EXECUTION READINESS

Inspected `supabase/tests/mission08_rls_and_rpc_security.sql` (lines 1–324):
- **Required Schemas/Roles:** `auth.users`, `anon`, `authenticated`, `request.jwt.claims` (`role`, `sub`).
- **Required Tables:** `public.profiles`, `public.subscriptions`, `public.cursos`, `public.processed_webhook_events`, `public.stripe_audit_logs`, `public.legal_consents`, `public.session_edits`, `public.inscripciones`.
- **Required RPCs:** `public.add_xp`, `public.confirm_course_enrollment`, `public.confirm_rental_booking`, `public.registrar_curso_gratuito`.
- **5 Test Sections Verified:**
  1. Anonymous (`anon`) blocked from sensitive tables and privileged RPCs.
  2. Authenticated student (`User A`) isolated from `User B` and blocked from privileged RPCs / paid course bypass.
  3. Instructor vs Admin role checks (`session_edits` vs `stripe_audit_logs`).
  4. Cross-tenant / cross-user `inscripciones` isolation.
  5. Duplicate enrollment idempotency (`registrar_curso_gratuito`).
- **Runtime Status:** **NOT TESTED** (pending Phase 11D clean-room bootstrap).

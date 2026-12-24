# DATABASE & SUPABASE SECURITY AUDIT — MISSION 11

**Auditor:** Agent B (Database & Supabase Security)
**Target:** `apps/getxobelaeskola-web/supabase/migrations/**`, `supabase/tests/**`, `supabase/functions/**`, `supabase/schema.sql`, `src/lib/supabase/**`

## Summary
- **Critical:** 4 (`DB-01`..`DB-04`)
- **High:** 4 (`DB-05`..`DB-08`)
- **Medium:** 3 (`DB-09`..`DB-11`)
- **Low:** 1 (`DB-12`)
- **Live DB Execution Status:** **NOT TESTED** (`supabase` CLI not installed in audit environment).

## Key Findings
1. **DB-01 (Critical):** `public.profiles` `FOR UPDATE` policies (`20260222000000_multi_tenancy.sql:92`, `20260326000000_photo_voting_system.sql:32`) allow any authenticated user to update `rol`, `status_socio`, `tenant_id`, `xp`, `total_xp`, `stripe_customer_id`.
2. **DB-02 (Critical):** `20260401000001_security_remediation_rpc_and_integrity.sql:17-37` used wrong 4-arg signatures for `confirm_course_enrollment` (7-arg) and `confirm_rental_booking` (8-arg), silently caught by `EXCEPTION WHEN undefined_function`.
3. **DB-03 (Critical):** `enroll_student_atomic(UUID, TEXT)` (`20250223000000_atomic_enrollment.sql:87-198`) was omitted from `20260401000001`, retaining `auth.uid() IS NULL` (`anon`) bypass and no `cursos.precio = 0` check.
4. **DB-04 (Critical):** Legacy permissive client-write RLS policies remain active on `certificados` (`"Emitir certificado propio"`), `logros_alumno` (`"Desbloquear logro propio"`), `habilidades_alumno`, `progreso_alumno`, and `reservas_experiencia`.
5. **DB-05 (High):** `"View tenant profiles"` (`20260222000000_multi_tenancy.sql:91`) and `20260325000000_public_profiles.sql` expose cross-user PII.
6. **DB-06 (High):** Unrevoked `SECURITY DEFINER` RPCs (`get_leaderboard`, `incrementar_racha_quizzes`, `resetear_racha_quizzes`, `registrar_actividad_alumno`, `process_weekly_challenge_progress`, etc.) lack authorization checks and `SET search_path = public, pg_temp`.
7. **DB-07 (High):** Multi-tenancy drift (`20250224000000` vs `20260222000000`), spoofable `set_tenant_id_from_user()`, and unscoped `createAdminClient()` in `/api/admin/**`.
8. **DB-08 (High):** `supabase/functions/delete-logbook-files/index.ts` lacks caller/webhook auth; `feedback-audio` and `instructor_feedback` RLS lack role checks.
9. **DB-09 (Medium):** `bonos_usuario` lacks `stripe_session_id` unique constraint; `verifyPaymentSync` queries non-existent `subscriptions.stripe_session_id`.
10. **DB-10 (Medium):** `supabase/tests/mission08_rls_and_rpc_security.sql` has schema mismatches (`legal_consents`, `session_edits`) and masks `undefined_function`.
11. **DB-11 (Medium):** `simulation/start` & `simulation/submit` bypass `preguntas` RLS via `createAdminClient()`; `desafios_diarios` exposes `respuesta_correcta`.
12. **DB-12 (Low):** `admin/marketing/process/route.ts` uses `===` for `CRON_SECRET` and exposes `GET`.

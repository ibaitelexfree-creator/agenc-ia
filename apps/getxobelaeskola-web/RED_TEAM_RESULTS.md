# RED TEAM RESULTS — MISSION 11

**Auditor:** Agent E (Adversarial Red Team — Static & Controlled Trace Analysis)
**Target:** `apps/getxobelaeskola-web` (No production targets touched)

## Summary
- **Critical:** 3 (`RT-01`..`RT-03`)
- **High:** 5 (`RT-04`, `RT-05`, `RT-06`, `RT-08`, `RT-09`)
- **Medium:** 3 (`RT-07`, `RT-10`, `RT-11`)
- **Low:** 1 (`RT-12`)

## Exploitable Attack Paths Identified
1. **RT-01 (Critical — Vertical Privilege Escalation):** Authenticated student updates `profiles.rol = 'admin'` via PostgREST -> gains full `/api/admin/**` access.
2. **RT-02 (Critical — Payment Bypass):** `anon`/`authenticated` calls `confirm_course_enrollment` (7-arg) or `confirm_rental_booking` (8-arg) directly because `20260401000001` revoked wrong 4-arg signatures.
3. **RT-03 (Critical — Auth & Paywall Bypass):** `anon`/`authenticated` calls `enroll_student_atomic(UUID, TEXT)` (unpatched in `20260401000001`) to enroll in paid courses for free.
4. **RT-04 (High — Discount Abuse):** Authenticated user sets `is_member: true` in `profiles.avatar_url` (`children_json:`) to get 50% off paid courses.
5. **RT-05 (High — Webhook Replay / Race):** Concurrent Stripe `checkout.session.completed` webhooks for `bono_horas` grant duplicate hour packs.
6. **RT-06 (High — Cross-Tenant Access):** `/api/admin/**` uses `createAdminClient()` without `.eq('tenant_id', profile.tenant_id)`.
7. **RT-07 (Medium — Metering Spoofing):** `middleware.ts:104-112` trusts client `x-tenant-id` header for `x-metering-tenant-id`.
8. **RT-08 (High — PII Disclosure):** `"View tenant profiles"` RLS + `avatar_url` `children_json:` leaks user & minors' PII.
9. **RT-09 (High — Certificate/XP Forgery):** Permissive `INSERT`/`UPDATE` RLS on `certificados`, `intentos_evaluacion`, `logros_alumno`, `instructor_feedback`, and `POST /api/achievements`.
10. **RT-10 (Medium — Unauthenticated Integrations):** `POST /api/legal/consent` (service-role), `/api/chat`, `/api/academy/chatbot`, and `simulation/submit` answer oracle.
11. **RT-11 (Medium — Redirect Abuse):** Unvalidated `Origin`/`X-Forwarded-Host` in 5 Stripe checkout/portal routes.
12. **RT-12 (Low — Hygiene):** Non-constant-time secret checks, `/api/test_module`, raw `error.message`.

## Blocked Attack Paths (Verified)
- OAuth/OTP open redirect (`api/auth/callback`, `auth/confirm`, `api/auth/logout`)
- Develop-to-production Supabase/OAuth contamination (`env-validation.mjs`)
- PostgREST `.or()` filter injection (`sanitizePostgrestFilter`)
- Unauthenticated cron/IoT calls (`timingSafeEqualSecret`)
- Direct `add_xp` & `registrar_curso_gratuito` paid-course bypass

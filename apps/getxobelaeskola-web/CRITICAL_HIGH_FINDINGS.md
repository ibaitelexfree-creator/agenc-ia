# CRITICAL & HIGH FINDINGS — MISSION 11

## Critical Findings (7)

1. **CRIT-01 (`API-01` / `DB-01` / `RT-01`): Self-Service Privilege Escalation on `public.profiles`**
   - **Files:** `supabase/schema.sql:142`, `supabase/migrations/20260222000000_multi_tenancy.sql:92`, `20260326000000_photo_voting_system.sql:32`, `src/lib/auth-guard.ts:24-66`
   - **Summary:** Authenticated users can `UPDATE` their own `rol`, `status_socio`, `tenant_id`, `xp`, and `total_xp` via PostgREST, gaining full admin access and 50% member discounts.
   - **Status:** Open.

2. **CRIT-02 (`API-02` / `DB-02` / `RT-02`): Broken `REVOKE` on `confirm_course_enrollment` & `confirm_rental_booking`**
   - **Files:** `supabase/migrations/20240101000050_premium_stripe_audit.sql:25-110`, `20260401000001_security_remediation_rpc_and_integrity.sql:17-37`
   - **Summary:** `REVOKE ALL` used wrong 4-arg signatures instead of 7-arg and 8-arg signatures, silently failing via `EXCEPTION WHEN undefined_function`. Both `SECURITY DEFINER` RPCs remain callable by `anon` and `authenticated`.
   - **Status:** Broken / Open.

3. **CRIT-03 (`API-02` / `DB-03` / `RT-03`): Unpatched `enroll_student_atomic` (`anon` & Paid-Course Bypass)**
   - **Files:** `supabase/migrations/20250223000000_atomic_enrollment.sql:87-198`, `20260401000001:3`
   - **Summary:** Omitted from `20260401000001` despite header comment; allows `auth.uid() IS NULL` (`anon`) and any `authenticated` user to enroll in paid courses for free.
   - **Status:** Open.

4. **CRIT-04 (`DB-04` / `RT-09`): Permissive Client-Write RLS on `certificados`, `logros_alumno`, `habilidades_alumno`, `progreso_alumno`, `reservas_experiencia`**
   - **Files:** `supabase/migrations/20240101000003_fix_phase2_rls.sql:5,11,14,24`, `20240101000002:121`, `20240101000059:106-107`
   - **Summary:** Any authenticated student can self-issue official certificates (`diploma_capitan`), unlock achievements/XP, and mark courses completed.
   - **Status:** Open.

5. **CRIT-05 (`API-03` / `DB-09` / `RT-05`): Infinite Bono Hours Duplication (`bono_horas`)**
   - **Files:** `src/app/actions/stripe.ts:44-61`, `src/lib/stripe/webhook-handlers.ts:283-321`, `supabase/migrations/20260220_create_bonos_system.sql:21-31`
   - **Summary:** `verifyPaymentSync` has no idempotency branch for `bono_horas`, and `bonos_usuario` has no `stripe_session_id` unique constraint.
   - **Status:** Open.

6. **CRIT-06 (`FE-01` / `API-05` / `RT-08`): Minors' Sensitive PII Exposure (`children_json:` in `profiles.avatar_url`)**
   - **Files:** `src/components/student/ChildrenManagementModal.tsx:464-475`, `src/app/api/profile/[userId]/route.ts:183`, `src/app/api/academy/leaderboard/route.ts:58`, `src/app/api/student/leaderboard/route.ts:35`, `src/app/api/forum/questions/route.ts:21`
   - **Summary:** Minors' names, DNIs, birth dates, and medical/special needs stored in `avatar_url` are returned unfiltered on public/leaderboard/forum endpoints.
   - **Status:** Open.

7. **CRIT-07 (`INF-01`): Unauthenticated `orchestrator` & `mission-control` Exposed Over HTTPS with Production `.env`**
   - **Files:** `docker-compose.yml:45-104`, `orchestration/index.js`, `.github/workflows/deploy-getxobelaeskola.yml:78`
   - **Summary:** Exposed without auth middleware; `/api/visual/proxy` allows SSRF; `/mcp/execute` and `/api/resources/*` allow control actions; shares `.env.production`.
   - **Status:** Open.

---

## High Findings (9)

1. **HIGH-01 (`FE-02` / `API-04` / `RT-04`): 50% Course Member Discount Bypass via `children_json:`** (`src/app/api/student/update-profile/route.ts`, `src/app/api/checkout/route.ts:244-277`)
2. **HIGH-02 (`DB-05` / `RT-08`): Tenant-Wide `profiles` PII Exposure via `"View tenant profiles"`** (`supabase/migrations/20260222000000_multi_tenancy.sql:91`)
3. **HIGH-03 (`API-06` / `RT-09`): Arbitrary Achievement & XP Unlocking via `POST /api/achievements`** (`src/app/api/achievements/route.ts:47-113`)
4. **HIGH-04 (`FE-04` / `API-07` / `RT-11`): Untrusted `Origin`/`X-Forwarded-Host` & Unvalidated `locale` in 5 Stripe Checkout/Portal Routes** (`src/app/api/checkout*/route.ts`, `src/app/api/membership/*/route.ts`)
5. **HIGH-05 (`FE-03`): Unvalidated `returnTo` Open Redirect in `LoginForm.tsx` & `LoginPageClient.tsx`**
6. **HIGH-06 (`DB-07` / `RT-06`): Cross-Tenant Access in `/api/admin/**` (`createAdminClient()` Without `tenant_id` Scoping)**
7. **HIGH-07 (`DB-06`): Unrevoked `SECURITY DEFINER` RPCs Missing Authorization & `SET search_path`** (`get_leaderboard`, `incrementar_racha_quizzes`, `resetear_racha_quizzes`, `registrar_actividad_alumno`, `process_weekly_challenge_progress`, etc.)
8. **HIGH-08 (`DB-08`): Arbitrary Storage Deletion in `delete-logbook-files` Edge Function & Permissive Storage/Feedback Policies**
9. **HIGH-09 (`INF-02`, `INF-03`, `INF-04`): Hardcoded Secrets in `scripts/legacy/temp_docker_compose.yml` Bypassing `secret-scan.mjs`, Production `Dockerfile` Placeholder Env + `devDependencies`, and 94.6% Missing `integrity` Hashes in `package-lock.json` + UTF-16LE `sbom.cdx.json` + `xlsx@0.18.5`**

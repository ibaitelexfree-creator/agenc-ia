# SECURITY REMEDIATION MASTER TRACEABILITY

**Mission:** Master Mission — Original Security Remediation (Mission 01 Closure)  
**Phase:** Phase 13  
**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Standard:** `PROJECT_AGENT_WORKING_RULES.md` followed.

## 1. Historical Baseline vs. Current Status

The original Mission 01 audit identified 40 findings (13 Critical, 12 High, 10 Medium, 5 Low). Subsequent missions (05, 06, 07, 08, 09, 10, 11, 12, and Phases 10–12A.8) consolidated, remediated, and tracked these findings.

| ID | Original severity | Vulnerability | Affected file | Current status | Fix required | Test evidence |
|---|---|---|---|---|---|---|
| M01-CRIT-01 | Critical | Notion Sync RCE / unauthenticated trigger | `src/app/api/notion/sync/route.ts` | FIXED AND VERIFIED (RCE removed); BLOCKED (M2M webhook) | M2M HMAC-SHA256 webhook under `src/app/api/webhooks/notion-sync/` requires operator authorization | `RCE_REMEDIATION_REPORT.md`, `npx vitest run` (104 files, 639 tests) |
| M01-CRIT-02 | Critical | `requireAdmin()` / `checkAuth()` bypass | `src/lib/auth-guard.ts` | FIXED AND VERIFIED | None | `src/lib/auth-guard.test.ts` (10/10) |
| M01-CRIT-03 | Critical | `getSession()` used instead of `getUser()` in student API | `src/app/api/student/micro-lecciones/route.ts` | FIXED BUT NOT VERIFIED (Runtime) | Fixed in Phase 13 (`getUser()`); runtime E2E pending | `npx tsc --noEmit` |
| M01-CRIT-04 | Critical | Privilege escalation via profile/role update | `src/app/api/admin/update-profile/route.ts`, `src/lib/auth-guard.ts` | FIXED AND VERIFIED | None | `src/lib/auth-guard.test.ts`, `src/app/api/profile/route.test.ts` (4/4) |
| M01-CRIT-05 | Critical | IDOR on profile, orders, enrollments, bookings | `src/app/api/profile/[userId]/route.ts`, `src/app/api/admin/*` | FIXED AND VERIFIED | None | `src/lib/security/mission07-security.test.ts`, `src/app/api/profile/route.test.ts` |
| M01-CRIT-06 | Critical | RLS disabled on `experiencias`, `indexing_log`, `intentos_evaluacion` | `supabase/migrations/20260401000000_security_remediation_rls.sql` | FIXED BUT NOT VERIFIED (BLOCKED) | Execute `supabase/tests/mission08_rls_and_rpc_security.sql` on isolated PostgreSQL | Static SQL migration present; live DB blocked in sandbox |
| M01-CRIT-07 | Critical | Excessive PostgreSQL grants (`anon`, `authenticated`) | `supabase/migrations/20260401000000_security_remediation_rls.sql` | FIXED BUT NOT VERIFIED (BLOCKED) | Execute against isolated PostgreSQL | Static SQL migration present; live DB blocked in sandbox |
| M01-CRIT-08 | Critical | Publicly permissive policies on `newsletters`, `newsletter_subscriptions` | `supabase/migrations/20260401000000_security_remediation_rls.sql` | FIXED BUT NOT VERIFIED (BLOCKED) | Execute against isolated PostgreSQL | Static SQL migration present; live DB blocked in sandbox |
| M01-CRIT-09 | Critical | `SECURITY DEFINER` RPCs without ownership/`search_path` checks | `supabase/migrations/20260401000001_security_remediation_rpc_and_integrity.sql` | FIXED BUT NOT VERIFIED (BLOCKED) | Execute against isolated PostgreSQL | Static SQL migration present; live DB blocked in sandbox |
| M01-CRIT-10 | Critical | Hardcoded secrets / exposed JWTs in `.env*` & repo | `.env.example`, `scripts/secret-scan.mjs` | PARTIALLY FIXED (BLOCKED on rotation) | Rotate exposed credentials (`CREDENTIAL_ROTATION_RUNBOOK.md`); purge `.n8n_local/` | `node ../../scripts/secret-scan.mjs` (4585 files, 0 findings) |
| M01-CRIT-11 | Critical | Stripe `verifyPaymentSync` client trust / ownership bypass | `src/app/actions/stripe.ts` | FIXED AND VERIFIED | Live Stripe TEST mode webhook runtime check on staging | `src/app/actions/stripe.test.ts` (4/4) |
| M01-CRIT-12 | Critical | Stripe webhook signature & replay / idempotency | `src/app/api/webhook/route.ts`, `src/lib/stripe/webhook-handlers.ts` | FIXED AND VERIFIED | Live Stripe TEST mode webhook runtime check on staging | `src/lib/security/api-payment-remediation.test.ts` |
| M01-CRIT-13 | Critical | Unauthenticated/weak Cron & internal APIs | `src/app/api/cron/*` | FIXED AND VERIFIED | Verify `CRON_SECRET` injection on VPS | Fail-closed `CRON_SECRET` checks verified in unit tests |
| M01-HIGH-01..12 | High | Docker root/caps, `instrumentation.ts` env validation, XSS (`JsonLd.tsx`), OAuth redirect, headers, `.cloud` HTTP 402 | `Dockerfile`, `src/instrumentation.ts`, `src/components/shared/JsonLd.tsx`, `src/lib/auth/oauth-redirect.ts`, `next.config.mjs` | PARTIALLY FIXED / BLOCKED | `src/instrumentation.ts` updated in Phase 13; live Docker/VPS/E2E blocked | `npx vitest run` (639/639), `oauth-redirect.test.ts`, `api-headers.test.ts` |

# API SECURITY AUDIT — MISSION 11

**Auditor:** Agent A (Application & API Security)
**Target:** `apps/getxobelaeskola-web/src/app/api/**`, `src/app/actions/**`, `src/lib/auth-guard.ts`, `src/middleware.ts`

## Summary
- **Critical:** 3 (`API-01`..`API-03`)
- **High:** 4 (`API-04`..`API-07`)
- **Medium:** 7 (`API-08`..`API-14`)
- **Low:** 1 (`API-15`)

## Key Findings
1. **API-01 (Critical):** Self-service privilege escalation via `public.profiles` `UPDATE` RLS (`20260222000000_multi_tenancy.sql:92`, `20260326000000_photo_voting_system.sql:32`) — `requireAdmin()` (`src/lib/auth-guard.ts:24-28,49`) trusts `profiles.rol`.
2. **API-02 (Critical):** Unrevoked `SECURITY DEFINER` RPCs (`confirm_course_enrollment` 7-arg, `confirm_rental_booking` 8-arg, `enroll_student_atomic` 2-arg) due to wrong 4-arg `REVOKE` signatures and omitted patch in `20260401000001`.
3. **API-03 (Critical):** Infinite `bono_horas` duplication in `verifyPaymentSync` (`src/app/actions/stripe.ts:44-61`) and `processBonoPurchase` (`src/lib/stripe/webhook-handlers.ts:283-321`); `bonos_usuario` lacks `stripe_session_id` unique constraint.
4. **API-04 (High):** 50% course member discount bypass via user-writable `profiles.avatar_url` (`children_json:`) in `POST /api/student/update-profile` and `POST /api/checkout:244-277`.
5. **API-05 (High):** Minors' PII (`children_json:`) exposed via `/api/profile/[userId]`, `/api/academy/leaderboard`, `/api/student/leaderboard`, `/api/forum/questions*`.
6. **API-06 (High):** Arbitrary achievement & XP unlocking via `POST /api/achievements` (`src/app/api/achievements/route.ts:47-113`).
7. **API-07 (High):** Header-spoofable `Origin`/`X-Forwarded-Host` and unvalidated `locale` in all 5 Stripe checkout/portal routes.
8. **API-08 (Medium):** Unauthenticated & unthrottled AI endpoints (`/api/chat`, `/api/academy/chatbot`).
9. **API-09 (Medium):** Unauthenticated `GET /api/newsletter/unsubscribe` (CSRF) and unthrottled `POST /api/newsletter/subscribe`.
10. **API-10 (Medium):** Unauthenticated service-role insert into `legal_consents` via `POST /api/legal/consent`.
11. **API-11 (Medium):** HTML injection in `contactNotificationTemplate` and transactional email templates (`src/lib/email-templates.ts`).
12. **API-12 (Medium):** Unauthenticated `GET /api/feedback`, unvalidated `student_id` storage path, and unvalidated `duracion_h` in `/api/logbook/save-tracking`.
13. **API-13 (Medium):** Race conditions in course capacity (`checkout`), rental confirmation, `evaluation/submit`, and `peer-review`.
14. **API-14 (Medium):** In-memory `rateLimit()` (`src/lib/security/rate-limit.ts`) unused on costly/sensitive routes.
15. **API-15 (Low):** Non-constant-time secret checks (`tools/wind`, `admin/marketing/process`), `getSession()` in `micro-lecciones`, leftover `/api/test_module`, raw `error.message` leakage.

## Verified Controls
- Stripe webhook signature verification (`stripe.webhooks.constructEvent`)
- `sanitizePostgrestFilter` on admin search/explorer routes
- `origin-resolver.ts` & `sanitizeReturnTo` on auth callback/confirm/logout
- `timingSafeEqualSecret` on core crons (`check-alerts`, `process-newsletters`, `weekly-challenge`, `email/send`, `iot/wind`)

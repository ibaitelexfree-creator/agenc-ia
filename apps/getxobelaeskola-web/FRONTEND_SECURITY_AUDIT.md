# FRONTEND & NEXT.JS SECURITY AUDIT — MISSION 11

**Auditor:** Agent C (Frontend & Next.js Security)
**Target:** `apps/getxobelaeskola-web/src/components/**`, `src/app/**`, `src/lib/auth/**`, `next.config.mjs`

## Summary
- **Critical:** 1 (`FE-01`)
- **High:** 3 (`FE-02`..`FE-04`)
- **Medium:** 4 (`FE-05`..`FE-08`)
- **Low / Info:** 3 (`FE-09`..`FE-11`)

## Key Findings
1. **FE-01 (Critical):** Minor children's PII (`children_json:` in `profiles.avatar_url` from `ChildrenManagementModal.tsx`) exposed by `/api/profile/[userId]`, `/api/academy/leaderboard`, `/api/student/leaderboard`, and `PublicProfileMain.tsx`.
2. **FE-02 (High):** Client-controlled 50% membership discount tampering via `avatar_url` (`children_json:` `is_member: true`).
3. **FE-03 (High):** Unvalidated `returnTo` open redirect in `LoginForm.tsx:97-102` and `LoginPageClient.tsx:16,27-31`.
4. **FE-04 (High):** Untrusted `Origin`, `Host`, and `X-Forwarded-Host` headers in all 5 Stripe checkout/portal routes.
5. **FE-05 (Medium):** `Content-Security-Policy` in `next.config.mjs:47` only sets `frame-ancestors`; omits `default-src`, `script-src`, `object-src`, `base-uri`.
6. **FE-06 (Medium):** Unescaped JSON-LD `<script>` in `experiences/page.tsx:187` and `rental/page.tsx:227`; unsanitized `dangerouslySetInnerHTML` in `UnitReaderMain.tsx` and `BranchingScenarioMission.tsx`.
7. **FE-07 (Medium):** State-changing `GET` endpoints (`newsletter/unsubscribe`, `admin/marketing/process`, `cron/process-newsletters`).
8. **FE-08 (Medium):** Unescaped HTML in `contactNotificationTemplate` and unauthenticated AI endpoints (`/api/chat`, `/api/academy/chatbot`).
9. **FE-09 (Low):** `cookies()` `DynamicServerError` swallowing in `src/lib/supabase/server.ts:31-41`; `getSession()` in `micro-lecciones/route.ts:10`.
10. **FE-10 (Low):** Unvalidated `locale` redirect in `/api/auth/logout` and missing `Secure` flag on `NEXT_LOCALE`.
11. **FE-11 (Info):** Leftover `/api/test_module`, internal Supabase dashboard link in `payment-success/page.tsx:216-225`, `ignoreBuildErrors`/`ignoreDuringBuilds` in `next.config.mjs`.

## Verified Controls
- Zero `SUPABASE_SERVICE_ROLE_KEY` or server-only secrets in `'use client'` bundles or `NEXT_PUBLIC_*`.
- `verifyPaymentSync` and blog admin Server Actions enforce auth/ownership/MIME checks.
- `JsonLd.tsx` escapes `<` to `\u003c`.
- `public/sw.js` self-unregisters and clears caches.

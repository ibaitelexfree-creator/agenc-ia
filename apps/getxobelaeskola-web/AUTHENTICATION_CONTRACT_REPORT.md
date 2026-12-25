# AUTHENTICATION CONTRACT REPORT (MISSION 12)

**Scope:** Coordination of Mission 07 (Backend) and Mission 09 (Frontend)

## 1. Authentication & Authorization Guards (`src/lib/auth-guard.ts`)
- `checkAuth()`: Uses `createClient().auth.getUser()` (server-verified JWT) and fetches `profiles` via `createAdminClient()`.
- `requireAdmin()`: Returns `401` if unauthenticated, `403` if `profile.rol !== 'admin'`.
- `requireInstructor()`: Returns `401` if unauthenticated, `403` if `profile.rol !== 'admin' && profile.rol !== 'instructor'`.

## 2. Session & OAuth Contracts
- **`src/lib/auth/session-hint.ts`**: `hasSessionHint()`, `setSessionHintCookie()`, `clearSessionHintCookie()` manage a client-side UX hint cookie (`gbe_has_session=1`, `SameSite=Lax`, `Secure` on HTTPS). It never bypasses server-side auth.
- **`src/lib/auth/oauth-redirect.ts`**: `resolveClientAppUrl()`, `buildAuthCallbackUrl()`, `buildRedirectCookieOptions()` enforce `DEVELOP OAUTH ISOLATION` (blocking production origins and non-HTTPS in `NODE_ENV=production` develop mode). Verified by 19/19 passing tests in `oauth-redirect.test.ts`.

## 3. Server Action Authorization (`src/app/actions/stripe.ts`)
- `verifyPaymentSync(sessionId)` validates `sessionId` format (`^cs_(test|live)_[A-Za-z0-9_]+$`), enforces `userClient.auth.getUser()`, verifies session ownership (`user_id` / `client_reference_id` / case-insensitive `email`), checks `payment_status === 'paid'`, and enforces idempotency. Verified by 4/4 passing tests in `stripe.test.ts`.

## 4. API Route Contracts & Identified Gaps
- **Admin routes (`src/app/api/admin/**`)**: 49 routes scanned; all enforce `requireAdmin()` or `requireInstructor()`, except `student-logbook/route.ts` (inline `getUser()` + `rol` check, functionally equivalent) and `marketing/process/route.ts` (`CRON_SECRET` or `admin`).
- **Cron routes (`src/app/api/cron/**`)**: Fail-closed `CRON_SECRET` via `timingSafeEqualSecret()`.
- **Gap (Low/Medium):** `src/app/api/student/micro-lecciones/route.ts` (line 10) uses `supabase.auth.getSession()` instead of `supabase.auth.getUser()`.

# SESSION SECURITY REPORT

- **SSR Session Cookies:** Managed by `@supabase/ssr` in `src/middleware.ts` and `src/lib/supabase/server.ts` with `HttpOnly` and `SameSite=Lax`.
- **Session Hint Cookie (`gbe_has_session`):** Non-sensitive boolean hint (`httpOnly: false`, `SameSite=Lax`, `Secure` on `https:`), cleared on logout (`src/app/api/auth/logout/route.ts`).
- **OAuth Redirects:** `src/app/api/auth/callback/route.ts` uses `getPublicOrigin` and `sanitizeReturnTo` to block open redirects, `javascript:`/`data:` schemes, and protocol-relative URLs.
- **`localStorage` / `sessionStorage`:** No auth tokens or Supabase session secrets stored in browser storage; used only for UI/learning/cart state.
- **Fail-Safe Behavior:** `middleware.ts` and `callback/route.ts` catch auth/origin errors and fail closed without leaking tokens.

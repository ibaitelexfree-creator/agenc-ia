# PHASE 12A.4 — AUTHENTICATION AND SECRET AUDIT

- **Endpoint Auth:** `src/app/api/notion/sync/route.ts:18` enforces `await requireAdmin()` (session-based admin check).
- **Trigger Auth:** Production Supabase triggers pass a synchronization secret in HTTP query parameters.
- **Findings:**
  - **CRITICAL:** Secret in URL query parameters is exposed in proxy/HTTP logs and was exposed in prior SQL output (must be rotated).
  - **HIGH:** Mismatch between trigger query-param secret and `route.ts` `requireAdmin()` session auth.
- **Confidence:** `CONFIRMED`.

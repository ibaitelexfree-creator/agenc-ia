# PHASE 12A.7 — NOTION AUTHENTICATION COMPATIBILITY

## Findings (`STATIC SOURCE VERIFIED`)
- **Endpoint:** `apps/getxobelaeskola-web/src/app/api/notion/sync/route.ts` (L18–19) calls `await requireAdmin()`.
- **Guard:** `apps/getxobelaeskola-web/src/lib/auth-guard.ts` (L16–54) uses cookie-based `supabase.auth.getUser()`.
- **Compatibility:** **INCOMPATIBLE**. Supabase `pg_net` triggers send a query-parameter secret without browser cookies; `route.ts` ignores query-parameter secrets and `requireAdmin()` returns `401` when cookies are absent.

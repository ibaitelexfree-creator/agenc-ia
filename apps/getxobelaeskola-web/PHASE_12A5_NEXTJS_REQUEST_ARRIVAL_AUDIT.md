# PHASE 12A.5 — NEXT.JS REQUEST ARRIVAL AUDIT

## Inspected Files
- `apps/getxobelaeskola-web/src/middleware.ts` (L1–80)
- `apps/getxobelaeskola-web/src/app/api/notion/sync/route.ts` (L1–51)
- `apps/getxobelaeskola-web/src/lib/auth-guard.ts` (L1–67)

## Findings
1. **Middleware (`src/middleware.ts`):**
   - L13–21: Requests to `/api/*` bypass `next-intl` locale prefixes via `NextResponse.next()`.
   - L73–80+: Runs `createServerClient` and `supabase.auth.getUser()` using `request.cookies.getAll()`. It does **not** reject unauthenticated `/api/*` requests and does **not** return `402`.
2. **Route Handler (`src/app/api/notion/sync/route.ts`):**
   - L18–19: Calls `await requireAdmin()`. If `authError` is returned, it immediately returns `authError` (`401` or `403`).
   - L21–41: Parses `mode` and `table` from query params or JSON body. Does **not** read or validate any sync secret.
   - L43–49: Calls `NotionSyncService.syncTable()`, returning `200` or `500`.
3. **Authentication Guard (`src/lib/auth-guard.ts`):**
   - L16–21: `checkAuth()` uses `createClient()` (cookie-based SSR client) and `supabase.auth.getUser()`.
   - L43–54: `requireAdmin()` returns `401` (`Perfil no encontrado` / `No session`) when no browser session cookies are present, or `403` if `profile.rol !== 'admin'`.

## Authentication Flow Diagram

```text
Supabase pg_net POST (no browser cookies, secret in query params)
      |
      v
src/middleware.ts (/api/* -> NextResponse.next(), no cookie session, passes through)
      |
      v
src/app/api/notion/sync/route.ts (POST)
      |
      v
requireAdmin() -> checkAuth() -> supabase.auth.getUser() (cookies empty)
      |
      v
Returns HTTP 401 {"error": "No session"} (NEVER 402; query secret ignored)
```

## Confidence
- `CONFIRMED` by static source inspection.

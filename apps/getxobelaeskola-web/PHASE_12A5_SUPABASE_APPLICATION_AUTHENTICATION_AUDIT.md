# PHASE 12A.5 — SUPABASE TO APPLICATION AUTHENTICATION AUDIT

## Compatibility Matrix

| Security property | Current implementation | Evidence | Assessment |
|---|---|---|---|
| **Trigger authentication** | Sends secret in HTTP query parameters | Phase 12A.4 findings | Incompatible with endpoint |
| **Endpoint authentication** | `requireAdmin()` via Supabase cookie session | `src/lib/auth-guard.ts:16-54`, `route.ts:18` | Requires browser admin session |
| **Shared authentication mechanism** | None | `route.ts` does not read any query-param secret | **INCOMPATIBLE** (trigger will always get `401` if it reaches Next.js) |
| **Replay protection** | None | No timestamp/nonce validation in `route.ts` | Missing |
| **Secret storage** | Trigger secret in DB; app has no consumer | `route.ts` | Unused by app |
| **Secret exposure** | Query-string secret logged in proxy/CDN URLs | Standard HTTP URL logging | High risk if transmitted |
| **Unauthorized request rejection** | `requireAdmin()` returns `401`/`403` | `src/lib/auth-guard.ts:46,50` | Works for browsers, blocks `pg_net` |

## Conclusion
- `CONFIRMED`: The Supabase `pg_net` trigger authentication mechanism (query-parameter secret, no cookies) is **fundamentally incompatible** with `/api/notion/sync` (`requireAdmin()`). Even if HTTP `402` is resolved upstream, requests will fail with HTTP `401` at Next.js.

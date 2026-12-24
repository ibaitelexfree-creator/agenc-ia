# FRONTEND SECURITY MATRIX

| Domain | Control / File | Status | Notes |
|---|---|---|---|
| Secret Exposure | `src/lib/supabase/admin.ts` | PASS | Server-only; 0 `'use client'` imports |
| Secret Exposure | `next.config.mjs` | PASS | `productionBrowserSourceMaps: false`, `poweredByHeader: false` |
| Secret Exposure | `staging_bundle.tar.gz` | ACTION | 176 MB archive present in app root; remove before packaging |
| Server Actions | `src/app/actions/stripe.ts` | FIXED | Added auth (`getUser`), format check, ownership check, generic errors |
| Server Actions | `src/app/[locale]/admin/blog/actions.ts` | PASS | `requireAdmin` + `profile.rol === 'admin'` + allowlisted fields |
| OAuth & Redirects | `src/lib/security/url-validator.ts` | PASS | Rejects `//`, `\`, `javascript:`, `data:`, control chars |
| OAuth & Redirects | `src/lib/security/origin-resolver.ts` | PASS | Ignores `Host`/`X-Forwarded-*` in prod/develop; fail-closed |
| Sessions | `src/middleware.ts` | PASS | `@supabase/ssr` `HttpOnly` cookies; fail-safe `getUser()` |
| Security Headers | `next.config.mjs` (`buildAssetHeaders`) | FIXED | Added `Strict-Transport-Security` and `Permissions-Policy` |
| XSS / JSON-LD | `src/components/shared/JsonLd.tsx` | FIXED | Escaped `<` as `\u003c` in `JSON.stringify(data)` |

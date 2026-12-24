# TEST RESULTS

| Suite | Command | Result | Notes |
|---|---|---|---|
| `src/app/actions/stripe.test.ts` | `npx vitest run src/app/actions/stripe.test.ts` | **4/4 PASSED** | Tests malformed ID, unauthenticated call, cross-user IDOR, valid owner |
| `src/lib/auth/oauth-redirect.test.ts` | `npx vitest run ...` | **19/19 PASSED** | OAuth origin isolation & fail-closed behavior |
| `src/lib/security/url-validator.test.ts` | `npx vitest run ...` | **7/7 PASSED** | Open redirect & `javascript:`/`data:` rejection |
| `src/lib/asset-cache-policy.test.ts` | `npx vitest run ...` | **6/6 PASSED** | Cache-Control & asset header policies |
| `src/lib/supabase/env-validation.test.ts` | `npx vitest run ...` | **24/25 PASSED** | 1 pre-existing failure in `notion/sync/route.ts` (API route outside Mission 09 scope) |

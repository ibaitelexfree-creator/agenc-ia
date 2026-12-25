# SOURCE PROVENANCE REPORT — MISSION 10.1

## Summary
All 5 untracked source modules in `apps/getxobelaeskola-web/src/` are **complete, active dependencies** imported by tracked files. None should be deleted; they must be staged and committed during repository recovery.

| Module | Mission Origin | Tracked Importers | Verification |
| :--- | :--- | :--- | :--- |
| `src/components/providers/FullIntlLayout.tsx` | Mission 07 | 25+ `src/app/[locale]/*/layout.tsx` | Complete server component |
| `src/components/sections/Blog/BlogThumbnail.tsx` | Mission 07 | `BlogCard.tsx`, `BlogSection.tsx` | Complete client component |
| `src/lib/auth/oauth-redirect.ts` | Mission 09 | `GoogleAuthButton.tsx`, `LoginForm.tsx`, `RegisterForm.tsx`, `ForgotPasswordClient.tsx`, `oauth-redirect.test.ts` | `vitest`: 19/19 PASS; `tsc`: PASS |
| `src/lib/auth/session-hint.ts` | Mission 07 | `src/components/layout/Navbar.tsx` | `tsc`: PASS |
| `src/lib/supabase/env-validation.mjs` | Mission 09 | `middleware.ts`, `admin.ts`, `client.ts`, `server.ts`, `origin-resolver.ts`, `oauth-redirect.ts`, `env-validation.test.ts` | `node --check`: PASS; `vitest`: 24/25 PASS (1 unrelated failure in `notion/sync/route.ts`) |

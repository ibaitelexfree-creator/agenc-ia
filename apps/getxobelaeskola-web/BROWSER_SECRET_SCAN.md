# BROWSER SECRET SCAN

- **Service Role / `createAdminClient`:** Confined to `src/lib/supabase/admin.ts`, `src/app/api/**`, `src/app/actions/stripe.ts`, `src/app/sitemap.ts`, and `*.test.ts`.
- **`'use client'` Import Audit:** 0 client components import `supabase/admin`, `supabase/server`, `createAdminClient`, or `createServerClient`.
- **`NEXT_PUBLIC_*` Variables:** `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`. Zero private env vars referenced in `'use client'` files.
- **Source Maps:** `productionBrowserSourceMaps: false` in `next.config.mjs`.
- **Archive Artifact:** `staging_bundle.tar.gz` (176,271,360 bytes) exists in `apps/getxobelaeskola-web/` and should be deleted.

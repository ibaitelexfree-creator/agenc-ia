# PHASE 10F-1 — ENVIRONMENT VARIABLE INVENTORY

Variables documented in `.env.example` (names only; no secret values inspected or printed):
- **Supabase:** `NEXT_PUBLIC_SUPABASE_URL` (public, client/server), `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public, client/server), `SUPABASE_SERVICE_ROLE_KEY` (secret, server), `SUPABASE_URL` (server), `DATABASE_URL` (secret, server).
- **App URLs:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_APP_URL` (public, client/server; must point to DEVELOP origin).
- **Stripe (TEST mode):** `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (`pk_test_*`), `STRIPE_SECRET_KEY` (`sk_test_*`), `STRIPE_WEBHOOK_SECRET` (`whsec_*`).
- **Email (Resend):** `RESEND_API_KEY` (secret, server), `DEFAULT_FROM_EMAIL`, `ADMIN_EMAIL`.
- **Internal / Integrations:** `NOTION_TOKEN`, `NOTION_SYNC_SECRET`, `CRON_SECRET`, `INTERNAL_API_SECRET`, `IOT_API_KEY`, `WIND_SENSOR_API_KEY`.
- **Verification Level:** Documented in `.env.example`; remote `.env` presence/validity on `vps` requires operator verification.

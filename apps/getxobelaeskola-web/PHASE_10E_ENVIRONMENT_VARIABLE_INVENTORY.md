# PHASE 10E — ENVIRONMENT VARIABLE INVENTORY

| Variable | Required | Public/Secret | Used By | DEVELOP Requirement | Production Fallback Risk |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public | Supabase client/server, `deploy-develop.yml` | Isolated DEVELOP Supabase URL | Blocked by `env-validation.mjs` (`xbledhifomblirxurtyv` forbidden) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public | Supabase client/server, `deploy-develop.yml` | Isolated DEVELOP anon key | Blocked by `env-validation.mjs` |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Secret | `supabase/admin.ts`, `deploy-develop.yml` | Isolated DEVELOP service role key | Blocked by `env-validation.mjs` |
| `SUPABASE_URL` | Optional | Public | Server-side Supabase fallback | Same as `NEXT_PUBLIC_SUPABASE_URL` | Must not point to production |
| `NEXT_PUBLIC_APP_URL` | Yes | Public | OAuth, `api.ts`, `deploy-develop.yml` | `https://develop.controlmanager.cloud` | Blocked if `getxobelaeskola.com` / `.cloud` |
| `NEXT_PUBLIC_SITE_URL` | Optional | Public | Metadata / SEO | `https://develop.controlmanager.cloud` | Low |
| `DATABASE_URL` | Optional | Secret | Direct Postgres / scripts | Isolated DEVELOP DB URL | Must not point to production |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes (payments) | Public | Stripe client | `pk_test_...` | Must not use `pk_live_...` |
| `STRIPE_SECRET_KEY` | Yes (payments) | Secret | Stripe server | `sk_test_...` | Must not use `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | Yes (webhooks) | Secret | `/api/webhook` | `whsec_...` (test endpoint) | Must not use production webhook secret |
| `RESEND_API_KEY` | Optional | Secret | `/api/email/send`, newsletters | Test/dev key or disabled | Risk of sending real emails if prod key used |
| `DEFAULT_FROM_EMAIL` | Optional | Public | Email sender | Dev sender address | Low |
| `ADMIN_EMAIL` | Optional | Public | Admin notifications | Dev/operator email | Low |
| `CRON_SECRET` | Yes (cron) | Secret | `/api/cron/*` | Unique DEVELOP secret | Low |
| `INTERNAL_API_SECRET` | Yes (internal) | Secret | Internal APIs | Unique DEVELOP secret | Low |
| `NOTION_TOKEN` / `NOTION_SYNC_SECRET` | Optional | Secret | `/api/notion/sync` | Dev/disabled | Must not sync prod Notion |
| `IOT_API_KEY` / `WIND_SENSOR_API_KEY` | Optional | Secret | `/api/iot/wind` | Dev/disabled | Low |

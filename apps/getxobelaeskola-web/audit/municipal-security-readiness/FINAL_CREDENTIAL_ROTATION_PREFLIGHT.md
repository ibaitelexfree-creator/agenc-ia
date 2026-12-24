# FINAL CREDENTIAL ROTATION PREFLIGHT — GETXO BELA ESKOLA

**Policy:** Never display credential values. Never roll back to an exposed key.

| Order | Credential | Scope & Prod Isolation | Consumers | Update Locations | Downtime | Validation |
|---|---|---|---|---|---|---|
| **1** | `CRON_SECRET` | DEVELOP / VPS `n8n` | `src/app/api/cron/*`, `admin/marketing/process`, `email/send`, `n8n` | `/root/getxo-develop.env`, `n8n` | None | Trigger 1 test cron endpoint on candidate container |
| **2** | `STRIPE_WEBHOOK_SECRET` | Stripe **TEST** only (not Prod) | `src/app/api/webhook/route.ts` | `/root/getxo-develop.env`, `.env.local` | Brief webhook retry | Send Stripe Test webhook event |
| **3** | `STRIPE_SECRET_KEY` | Stripe **TEST** (`sk_test_`) only | `src/lib/stripe.ts`, `checkout/*`, `membership/*` | `/root/getxo-develop.env`, `.env.local` | None on candidate swap | `stripe.products.list({limit:1})` |
| **4** | `SUPABASE_SERVICE_ROLE_KEY` | DEVELOP (`wdxdxwwnvaekpttvchpy` != `xbledhifomblirxurtyv`) | `src/lib/supabase/admin.ts`, `webhook/route.ts`, `metering.ts`, `deploy-develop.yml` | Supabase Dashboard, `/root/getxo-develop.env`, GitHub Secrets | None on candidate swap | Healthcheck + admin query on `wdxdxwwnvaekpttvchpy` |

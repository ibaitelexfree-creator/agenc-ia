# CREDENTIAL ROTATION DEPENDENCY MAP

**Rule:** Never display credential values. Never roll back to an exposed key.

| Order | Credential | Dependent Services / Workflows | Downtime Risk | Safe Validation | Rollback (New Keys Only) | Shared w/ Prod? |
|---|---|---|---|---|---|---|
| **1** | `CRON_SECRET` | `src/app/api/cron/*`, `admin/marketing/process`, `email/send`, `n8n`/VPS cron | None (if `n8n` updated first) | Trigger 1 test cron endpoint on candidate container | Generate another new `CRON_SECRET` | Should be separate |
| **2** | `STRIPE_WEBHOOK_SECRET` | `src/app/api/webhook/route.ts`, Stripe Test Dashboard endpoint | Brief webhook retry window | Send Stripe Test webhook event to DEVELOP | Create new webhook signing secret in Stripe Test | **No** (Test only) |
| **3** | `STRIPE_SECRET_KEY` | `src/lib/stripe.ts`, `checkout/*`, `membership/*`, `portal` | None on candidate swap | Call `stripe.products.list({limit:1})` on candidate | Roll key in Stripe Test Dashboard | **No** (Test `sk_test_`) |
| **4** | `SUPABASE_SERVICE_ROLE_KEY` | `src/lib/supabase/admin.ts`, `webhook/route.ts`, `metering.ts`, `deploy-develop.yml` | None on candidate swap | Healthcheck + admin query on `wdxdxwwnvaekpttvchpy` | Regenerate service_role key in `wdxdxwwnvaekpttvchpy` | **No** (`wdxdxwwnvaekpttvchpy` != `xbledhifomblirxurtyv`) |

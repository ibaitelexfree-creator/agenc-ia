# FINAL USER AUTHORIZATION MATRIX — GETXO BELA ESKOLA

| # | Operation | Target | Impact | Authorization Required? |
|---|---|---|---|---|
| 1 | Apply 121 SQL migrations | `wdxdxwwnvaekpttvchpy` | Creates schema, RLS, triggers, RPCs on empty DEVELOP DB | **YES** |
| 2 | Rotate `CRON_SECRET` | `/root/getxo-develop.env` + `n8n` | Invalidates old cron secret; updates `n8n` | **YES** |
| 3 | Rotate `STRIPE_WEBHOOK_SECRET` | Stripe Test + `/root/getxo-develop.env` | Updates webhook signing secret for DEVELOP | **YES** |
| 4 | Rotate `STRIPE_SECRET_KEY` | Stripe Test + `/root/getxo-develop.env` | Updates Stripe Test API key for DEVELOP | **YES** |
| 5 | Rotate `SUPABASE_SERVICE_ROLE_KEY` | `wdxdxwwnvaekpttvchpy` + `/root/getxo-develop.env` + GH | Invalidates old service_role key on DEVELOP | **YES** |
| 6 | Re-authenticate `gh` CLI | Local keyring | Enables `gh secret list` & workflow dispatch | **YES** |
| 7 | Dispatch `deploy-develop.yml` | `getxo-develop` (VPS) | Builds and deploys `develop` to DEVELOP | **YES** |

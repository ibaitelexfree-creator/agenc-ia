# PHASE 10F-8 — CREDENTIAL SEPARATION MATRIX

| VARIABLE | DEVELOP | PRODUCTION | VALIDATION |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<dev-ref>.supabase.co` | `https://xbledhifomblirxurtyv.supabase.co` | Must NOT equal prod ref |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `<dev-anon-key>` | `<prod-anon-key>` | Must belong to `<dev-ref>` |
| `SUPABASE_SERVICE_ROLE_KEY` | `<dev-service-role>` | `<prod-service-role>` | Server-only; must belong to `<dev-ref>` |
| `NEXT_PUBLIC_APP_URL` | `https://develop.controlmanager.cloud` | `https://getxobelaeskola.cloud` | `env-validation.mjs` |
| `APP_ENV` / `NEXT_PUBLIC_APP_ENV` | `develop` | `production` | Compose + runtime |
| Stripe Keys | `pk_test_*` / `sk_test_*` | `pk_live_*` / `sk_live_*` | Prefix check |
| Resend | Sandbox / disabled | Live | `RESEND_API_KEY` |

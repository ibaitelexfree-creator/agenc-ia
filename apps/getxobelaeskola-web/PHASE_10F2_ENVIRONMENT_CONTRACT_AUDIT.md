# PHASE 10F-2 — ENVIRONMENT CONTRACT AUDIT

- `.env.example` documents 19 variables (Supabase, App URLs, Stripe, Resend, Notion/Internal/IoT).
- `env-validation.mjs` validates `NEXT_PUBLIC_APP_URL` fail-closed in DEVELOP (`https://` required when `NODE_ENV=production`).
- Remote `/opt/getxo-production/getxo-develop/.env` presence/values require operator verification.

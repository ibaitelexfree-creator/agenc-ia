# PHASE 10F-8 — CONTAINER RESTORATION CHECKLIST

1. Provision `/opt/getxo-production/getxo-develop/.env` with dedicated DEVELOP Supabase, Stripe TEST, and Resend sandbox credentials.
2. Verify `APP_ENV=develop` and `NEXT_PUBLIC_APP_ENV=develop` in `docker-compose.develop.yml`.
3. Only after `.env` is verified, recreate `getxo-web-develop` via `docker compose -f docker-compose.develop.yml up -d --build`.

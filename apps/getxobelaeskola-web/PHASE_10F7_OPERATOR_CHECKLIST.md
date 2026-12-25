# PHASE 10F-7 — OPERATOR CHECKLIST

1. Create dedicated DEVELOP Supabase project.
2. Populate `/opt/getxo-production/getxo-develop/.env` with DEVELOP Supabase + Stripe TEST + Resend sandbox.
3. Authorize `git push origin develop` and `docker compose -f docker-compose.develop.yml up -d --build`.

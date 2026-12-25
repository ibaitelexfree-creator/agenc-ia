# PHASE 10F-4 — REMEDIATION PLAN

1. **Operator:** Populate `/opt/getxo-production/getxo-develop/.env` with dedicated DEVELOP Supabase, Stripe TEST (`pk_test_`/`sk_test_`), and Resend sandbox credentials.
2. **Agent (after authorization):** `git push origin develop` and controlled `docker compose -f docker-compose.develop.yml up -d --build`.

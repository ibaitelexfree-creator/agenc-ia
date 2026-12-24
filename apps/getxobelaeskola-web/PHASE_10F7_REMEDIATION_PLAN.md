# PHASE 10F-7 — REMEDIATION PLAN

1. **Operator Decision:** Provision a dedicated DEVELOP Supabase project (separate from `xbledhifomblirxurtyv`).
2. **Credential Provisioning:** Populate `/opt/getxo-production/getxo-develop/.env` with the new DEVELOP Supabase URL/keys, Stripe TEST keys, and Resend sandbox.
3. **Deployment:** Push `develop` and recreate `getxo-web-develop` via `docker compose -f docker-compose.develop.yml up -d --build`.
4. **Verification:** Confirm `getxo-web-develop` points to the new DEVELOP project ref and never `xbledhifomblirxurtyv`.

# PHASE 10D — REMEDIATION PLAN

1. **Operator Action (Required):** Create `/opt/getxo-production/.env.develop` on the VPS (`chmod 600`, `root:root`) with isolated non-production credentials (develop Supabase, Stripe test keys, Resend dev key, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`).
2. **Verify Isolation:** Confirm `/opt/getxo-production/.env.develop` is non-empty and does not reference production Supabase or live Stripe keys.
3. **Authorize & Trigger:** Re-run `deploy-develop.yml` only after explicit operator authorization.

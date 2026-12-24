# PHASE 10F-6 — CONFIGURATION REMEDIATION PLAN

1. **Operator:** Confirm `xbledhifomblirxurtyv` is the dedicated DEVELOP Supabase project (or provision one).
2. **Operator:** Populate `/opt/getxo-production/getxo-develop/.env` with DEVELOP Supabase, Stripe TEST (`pk_test_`/`sk_test_`), and Resend sandbox credentials.
3. **Agent (after authorization):** `git push origin develop` and controlled DEVELOP deployment.

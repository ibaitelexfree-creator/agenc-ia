# PHASE 10F-1 — STRIPE TEST MODE AUDIT

- Requires `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (`pk_test_...`), `STRIPE_SECRET_KEY` (`sk_test_...`), and `STRIPE_WEBHOOK_SECRET` (`whsec_...`).
- Operator must verify key prefixes (`pk_test_` / `sk_test_`) in DEVELOP `.env` before deployment; no transactions initiated.

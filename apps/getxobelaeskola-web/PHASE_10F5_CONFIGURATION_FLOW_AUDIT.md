# PHASE 10F-5 — CONFIGURATION FLOW AUDIT

- `src/lib/supabase/env-validation.mjs` enforces fail-closed `NEXT_PUBLIC_APP_URL` validation (`https://develop.controlmanager.cloud` passes).
- Stripe and Supabase clients read from `process.env`; no code was modified.

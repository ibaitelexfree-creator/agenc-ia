# PHASE 10F-8 — PRODUCTION DATA EXPOSURE ASSESSMENT

- **CRITICAL:** `SUPABASE_SERVICE_ROLE_KEY` in `getxo-web-develop` (`3d7e89f17fee`) bypasses RLS and can read/write/delete any row in `xbledhifomblirxurtyv` via admin routes, cron jobs, webhooks, and server actions.
- Anon/authenticated clients in DEVELOP also read/write `xbledhifomblirxurtyv`.

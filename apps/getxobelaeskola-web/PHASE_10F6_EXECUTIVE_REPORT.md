# PHASE 10F-6 — EXECUTIVE REPORT

**Date:** 2026-12-20 | **Container:** `3d7e89f17fee` (`getxo-web-develop`) | **Final Decision:** **PARTIAL PASS**  

- **Supabase Project Reference:** `xbledhifomblirxurtyv` (`NEXT_PUBLIC_SUPABASE_URL` present; `SUPABASE_URL` absent -> **ONE ABSENT**; **UNKNOWN** whether `xbledhifomblirxurtyv` is DEVELOP or production without operator confirmation).
- **Environment Mode:** `NODE_ENV=production` (normal for Next.js build); `APP_ENV` and `NEXT_PUBLIC_APP_ENV` absent from `3d7e89f17fee` `Config.Env` (omitted at container creation); `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`.
- **Email Delivery:** `RESEND_API_KEY` absent -> **ALL OUTBOUND EMAIL DISABLED** (no alternative email provider configured).
- **Reproducibility:** `/opt/getxo-production/getxo-develop/.env` missing on disk.

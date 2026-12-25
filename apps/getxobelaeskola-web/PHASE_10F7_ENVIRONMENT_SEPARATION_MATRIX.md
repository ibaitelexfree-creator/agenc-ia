# PHASE 10F-7 — ENVIRONMENT SEPARATION MATRIX

| SERVICE | DEVELOP (`3d7e89f17fee`) | PRODUCTION (`2f9f3d636a42`) | STATUS | EVIDENCE |
|---|---|---|---|---|
| Domain | `develop.controlmanager.cloud` | `getxobelaeskola.cloud` | SEPARATE | `Config.Env` / Traefik |
| Supabase project ref | `xbledhifomblirxurtyv` | `xbledhifomblirxurtyv` | **SHARED (CRITICAL)** | `docker inspect` |
| Stripe mode | TEST (`pk_test_` / `sk_test_`) | LIVE (assumed) | SEPARATE | `docker inspect` |
| Email provider | Disabled (`RESEND_API_KEY` absent) | Configured | SAFE | `docker inspect` |
| `APP_ENV` / `NEXT_PUBLIC_APP_ENV` | Absent | N/A | MISSING | `docker inspect` |
| Reproducibility | `.env` missing on disk | N/A | **BLOCKED** | `ls -la` on VPS |

# PHASE 10F-7 — COMPLETE HANDOVER

**Date:** 2026-12-20 | **Decision:** FAIL — CONFIRMED PRODUCTION CREDENTIALS IN DEVELOP

---

# PHASE 10F-7 — EXECUTIVE REPORT

**Date:** 2026-12-20 | **Final Decision:** **FAIL — CONFIRMED PRODUCTION CREDENTIALS IN DEVELOP**  

- **CRITICAL FINDING:** Both `getxo-web` (`2f9f3d636a42`, Production) and `getxo-web-develop` (`3d7e89f17fee`, DEVELOP) reference the **exact same Supabase project**: `xbledhifomblirxurtyv`.
- **Classification:** **CONFIRMED PRODUCTION CREDENTIALS IN DEVELOP**.
- **Domain Migration:** `.com` (`getxobelaeskola.com`) -> `.cloud` (`getxobelaeskola.cloud` / `develop.controlmanager.cloud`).
- **No changes were made** (strictly read-only).

---

# PHASE 10F-7 — HISTORICAL DOMAIN RECONSTRUCTION

- Former production domain: `getxobelaeskola.com` (`www.getxobelaeskola.com`).
- Current production domain: `getxobelaeskola.cloud` (`modern.getxobelaeskola.cloud`).
- Current DEVELOP domain: `https://develop.controlmanager.cloud`.
- Supabase project reference `xbledhifomblirxurtyv` remained unchanged across the domain migration.

---

# PHASE 10F-7 — SUPABASE PROJECT IDENTITY

- **Production (`2f9f3d636a42`, `getxo-web`):** `xbledhifomblirxurtyv`
- **DEVELOP (`3d7e89f17fee`, `getxo-web-develop`):** `xbledhifomblirxurtyv`
- **Classification:** **CONFIRMED PRODUCTION CREDENTIALS IN DEVELOP**.

---

# PHASE 10F-7 — RUNTIME ENVIRONMENT MAPPING

- `NEXT_PUBLIC_SUPABASE_URL` in both `getxo-web` and `getxo-web-develop` resolves to `xbledhifomblirxurtyv`.
- `SUPABASE_URL` is absent in `getxo-web-develop`.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are present in `getxo-web-develop`.

---

# PHASE 10F-7 — DOMAIN AND DEPLOYMENT MAPPING

- `.com` (`getxobelaeskola.com`): Legacy domain.
- `.cloud` (`getxobelaeskola.cloud`): Production (`2f9f3d636a42`, `getxo-web`).
- `develop.controlmanager.cloud`: DEVELOP (`3d7e89f17fee`, `getxo-web-develop`).

---

# PHASE 10F-7 — HISTORICAL CREDENTIAL RISK

- **Classification:** **CONFIRMED PRODUCTION CREDENTIALS IN DEVELOP**
- **Risk:** **CRITICAL** — DEVELOP (`3d7e89f17fee`) is connected to the production Supabase project (`xbledhifomblirxurtyv`).

---

# PHASE 10F-7 — ENVIRONMENT SEPARATION MATRIX

| SERVICE | DEVELOP (`3d7e89f17fee`) | PRODUCTION (`2f9f3d636a42`) | STATUS | EVIDENCE |
|---|---|---|---|---|
| Domain | `develop.controlmanager.cloud` | `getxobelaeskola.cloud` | SEPARATE | `Config.Env` / Traefik |
| Supabase project ref | `xbledhifomblirxurtyv` | `xbledhifomblirxurtyv` | **SHARED (CRITICAL)** | `docker inspect` |
| Stripe mode | TEST (`pk_test_` / `sk_test_`) | LIVE (assumed) | SEPARATE | `docker inspect` |
| Email provider | Disabled (`RESEND_API_KEY` absent) | Configured | SAFE | `docker inspect` |
| `APP_ENV` / `NEXT_PUBLIC_APP_ENV` | Absent | N/A | MISSING | `docker inspect` |
| Reproducibility | `.env` missing on disk | N/A | **BLOCKED** | `ls -la` on VPS |

---

# PHASE 10F-7 — REMEDIATION PLAN

1. **Operator Decision:** Provision a dedicated DEVELOP Supabase project (separate from `xbledhifomblirxurtyv`).
2. **Credential Provisioning:** Populate `/opt/getxo-production/getxo-develop/.env` with the new DEVELOP Supabase URL/keys, Stripe TEST keys, and Resend sandbox.
3. **Deployment:** Push `develop` and recreate `getxo-web-develop` via `docker compose -f docker-compose.develop.yml up -d --build`.
4. **Verification:** Confirm `getxo-web-develop` points to the new DEVELOP project ref and never `xbledhifomblirxurtyv`.

---

# PHASE 10F-7 — SUPABASE ISOLATION GATE

- **Status:** **FAIL** — `getxo-web-develop` (`3d7e89f17fee`) shares Supabase project `xbledhifomblirxurtyv` with production (`2f9f3d636a42`).

---

# PHASE 10F-7 — STRIPE & EMAIL ISOLATION

- Stripe in DEVELOP: **TEST CONFIRMED** (`pk_test_`, `sk_test_`).
- Email in DEVELOP: **DISABLED** (`RESEND_API_KEY` absent).

---

# PHASE 10F-7 — REMAINING BLOCKERS

1. **CRITICAL:** Shared production Supabase project `xbledhifomblirxurtyv` in DEVELOP.
2. Missing `/opt/getxo-production/getxo-develop/.env` on `vps`.
3. Remote Linux CI auth/TLS & Phase 11D DDL.
4. Live Lighthouse/CWV & external API profiling on DEVELOP.

---

# PHASE 10F-7 — PROJECT PROGRESS DASHBOARD

- **Historical Verified Baseline:** `78%`
- **Previously Declared Progress:** `87%` (**3.75 h** remaining + **1.5 h** for dedicated DEVELOP Supabase provisioning/verification = **5.25 h**).
- **Production Certification:** `0%`

---

# PHASE 10F-7 — OPERATOR CHECKLIST

1. Create dedicated DEVELOP Supabase project.
2. Populate `/opt/getxo-production/getxo-develop/.env` with DEVELOP Supabase + Stripe TEST + Resend sandbox.
3. Authorize `git push origin develop` and `docker compose -f docker-compose.develop.yml up -d --build`.

---

# PHASE 10F-7 — FINAL DECISION

**Decision:** **FAIL**  
`getxo-web-develop` (`3d7e89f17fee`) is confirmed to use the production Supabase project `xbledhifomblirxurtyv`. No changes were made.


# PHASE 10F-8 — COMPLETE HANDOVER

**Date:** 2026-12-20 | **Decision:** PARTIAL PASS

---

# PHASE 10F-8 — EXECUTIVE REPORT

**Date:** 2026-12-20 | **Final Decision:** **PARTIAL PASS** (Complete isolation & remediation plan prepared; execution blocked on operator provisioning of a dedicated DEVELOP Supabase project).

- `getxo-web-develop` (`3d7e89f17fee`) currently shares Supabase project `xbledhifomblirxurtyv` with production (`2f9f3d636a42`).
- `supabase/migrations/` contains **116** SQL migration files.
- No changes were made (strictly read-only).

---

# PHASE 10F-8 — PRODUCTION DATA EXPOSURE ASSESSMENT

- **CRITICAL:** `SUPABASE_SERVICE_ROLE_KEY` in `getxo-web-develop` (`3d7e89f17fee`) bypasses RLS and can read/write/delete any row in `xbledhifomblirxurtyv` via admin routes, cron jobs, webhooks, and server actions.
- Anon/authenticated clients in DEVELOP also read/write `xbledhifomblirxurtyv`.

---

# PHASE 10F-8 — SUPABASE SCHEMA INVENTORY

- **Migrations:** 116 `.sql` files in `supabase/migrations/` covering academy levels, progress, evaluations, skills, RLS policies, RPCs, rentals, and security remediations.
- **Note:** No SQL was executed against any database.

---

# PHASE 10F-8 — PHASE 11D DDL FINDINGS

- **Status:** Authoritative Phase 11D DDL is not present locally; 116 migrations exist in `supabase/migrations/`, but any production-only manual DDL cannot be verified without operator confirmation.

---

# PHASE 10F-8 — DEVELOP PROVISIONING SPECIFICATION

- **A. Reproducible from Repo:** 116 SQL migrations in `supabase/migrations/`.
- **B. Manual Supabase Config:** Create new DEVELOP project, configure Auth redirect URLs (`https://develop.controlmanager.cloud/api/auth/callback`), Storage buckets, and Edge Functions (if any).
- **C. Operator Decisions:** Region, billing tier, and dedicated DEVELOP credentials.

---

# PHASE 10F-8 — DATA SEEDING & PRIVACY STRATEGY

- **Rule:** Never copy production PII/user data into DEVELOP.
- **Strategy:** Use synthetic test users, static reference data (courses, levels, units), and sanitized fixtures only.

---

# PHASE 10F-8 — CREDENTIAL SEPARATION MATRIX

| VARIABLE | DEVELOP | PRODUCTION | VALIDATION |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<dev-ref>.supabase.co` | `https://xbledhifomblirxurtyv.supabase.co` | Must NOT equal prod ref |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `<dev-anon-key>` | `<prod-anon-key>` | Must belong to `<dev-ref>` |
| `SUPABASE_SERVICE_ROLE_KEY` | `<dev-service-role>` | `<prod-service-role>` | Server-only; must belong to `<dev-ref>` |
| `NEXT_PUBLIC_APP_URL` | `https://develop.controlmanager.cloud` | `https://getxobelaeskola.cloud` | `env-validation.mjs` |
| `APP_ENV` / `NEXT_PUBLIC_APP_ENV` | `develop` | `production` | Compose + runtime |
| Stripe Keys | `pk_test_*` / `sk_test_*` | `pk_live_*` / `sk_live_*` | Prefix check |
| Resend | Sandbox / disabled | Live | `RESEND_API_KEY` |

---

# PHASE 10F-8 — CONTAINER RESTORATION CHECKLIST

1. Provision `/opt/getxo-production/getxo-develop/.env` with dedicated DEVELOP Supabase, Stripe TEST, and Resend sandbox credentials.
2. Verify `APP_ENV=develop` and `NEXT_PUBLIC_APP_ENV=develop` in `docker-compose.develop.yml`.
3. Only after `.env` is verified, recreate `getxo-web-develop` via `docker compose -f docker-compose.develop.yml up -d --build`.

---

# PHASE 10F-8 — ORDERED MIGRATION PLAN

- **Phase A:** Operator creates dedicated DEVELOP Supabase project.
- **Phase B–C:** Apply 116 migrations, RLS, Storage, Auth redirect URLs.
- **Phase D–E:** Provision DEVELOP credentials & restore `/opt/getxo-production/getxo-develop/.env`.
- **Phase F–G:** Validate isolation & obtain push/deploy authorization.
- **Phase H–K:** Deploy DEVELOP, verify runtime isolation (`<dev-ref>` != `xbledhifomblirxurtyv`), run synthetic tests, confirm production unchanged.

---

# PHASE 10F-8 — GO / NO-GO GATES

1. Dedicated DEVELOP Supabase project exists (`<dev-ref>` != `xbledhifomblirxurtyv`).
2. DEVELOP anon & service-role keys belong to `<dev-ref>`.
3. Schema, RLS, Auth redirects, and Storage configured.
4. `/opt/getxo-production/getxo-develop/.env` reproducible on disk.
5. Runtime validation rejects `xbledhifomblirxurtyv` in DEVELOP.
6. Explicit operator authorization granted.

---

# PHASE 10F-8 — SUPABASE SECURITY & BUILD LIMITATIONS

- `NEXT_PUBLIC_*` variables are embedded at Docker build time; `docker compose build` must run with DEVELOP `.env` present so client bundles do not embed production URLs/keys.

---

# PHASE 10F-8 — PROJECT PROGRESS DASHBOARD

- **Historical Verified Baseline:** `78%`
- **Previously Declared Progress:** `87%`
- **Remaining Engineering Hours:** `5.25 h` (3.75 h performance/validation + 1.5 h DEVELOP Supabase provisioning/verification)
- **Production Certification:** `0%`

---

# PHASE 10F-8 — REMAINING BLOCKERS

1. Dedicated DEVELOP Supabase project provisioning.
2. `/opt/getxo-production/getxo-develop/.env` restoration.
3. Remote Linux CI auth/TLS & Phase 11D DDL.
4. Live Lighthouse/CWV & external API profiling on DEVELOP.

---

# PHASE 10F-8 — FINAL DECISION

**Decision:** **PARTIAL PASS**  
Complete Supabase isolation remediation plan and GO/NO-GO gates prepared; execution remains blocked on operator provisioning of a dedicated DEVELOP Supabase project. No changes were made.


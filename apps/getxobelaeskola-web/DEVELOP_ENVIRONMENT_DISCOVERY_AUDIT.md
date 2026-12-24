# DEVELOP ENVIRONMENT DISCOVERY & SUPABASE ISOLATION AUDIT

**Project:** Getxo Bela Eskola (`agenc-ia` / `apps/getxobelaeskola-web`)  
**Branch:** `develop` (HEAD: `814bdd41232830c5a4e7b12b59f15593224b3679`)  
**Mode:** READ-ONLY Discovery & Architecture Audit  

---

## 1. Executive Summary

**Central Finding:** **No independent Supabase DEVELOP project exists in the repository, CI/CD, or configuration.** You must create a new, independent Supabase DEVELOP project from scratch (or provision an isolated Supabase instance) and populate `../.env.develop` on the VPS before `Deploy Getxo Bela Eskola (develop) → VPS` can succeed.

- **Production Supabase Reference:** `xbledhifomblirxurtyv` (explicitly blocked in `deploy-develop.yml` and `src/lib/supabase/env-validation.mjs`).
- **DEVELOP Supabase Reference:** None found. Neither `.github/workflows/deploy-develop.yml`, `docker-compose.develop.yml`, `supabase/config.toml`, nor `supabase/.temp` contains a DEVELOP project reference.
- **Deployment Blocker:** `deploy-develop.yml` (Run `#32`) failed because `../.env.develop` on the VPS is missing or empty, and the workflow strictly forbids falling back to `../.env.production`, `$REF_APP_DIR/.env`, or `../.env`.

---

## 2. Current Deployment Failure

- **Workflow:** `.github/workflows/deploy-develop.yml` (`⛵ Deploy Getxo Bela Eskola (develop) → VPS`)
- **Failure Point:** Lines 139–150 check that `../.env.develop` (relative to `DEV_DIR="$(dirname "$REF_APP_DIR")/getxo-develop"`) is a regular, non-empty, non-symlink file, and lines 177–199 verify non-empty `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, and `SUPABASE_SERVICE_ROLE_KEY` without `xbledhifomblirxurtyv` or production app hosts.
- **Root Cause:** `../.env.develop` does not exist or is empty on the VPS.

---

## 3. Supabase Project Inventory

| Environment | Project reference | Evidence | Independent? | Status |
|---|---|---|---|---|
| **Production** | `xbledhifomblirxurtyv` | `src/lib/supabase/env-validation.mjs` (`FORBIDDEN_PROD_SUPABASE_REF`), `.github/workflows/deploy-develop.yml` (L186) | Yes | Active (protected) |
| **DEVELOP** | **NONE** | No ref in `deploy-develop.yml`, `docker-compose.develop.yml`, `supabase/.temp` (only `cli-latest`), or `src/` | N/A — Not provisioned | **Missing / Blocker** |
| **Staging** | `UNKNOWN` | `docker-compose.staging.yml` references `.env.staging` & `http://127.0.0.1:3005`; no project ref in repo | `UNKNOWN` (VPS `.env.staging` unverified) | Unverified |
| **Local** | `getxobelaeskola` (local CLI) | `supabase/config.toml` (`project_id = "getxobelaeskola"`, API `54321`, DB `54332`, PG `17`) | Yes (local Docker) | Configured |

---

## 4. Environment Variable Inventory

*All values omitted per security rules. Sourced from `.env.example`, `.env.production.example`, `Dockerfile.develop`, `docker-compose.develop.yml`, and `src/`.*

| Variable | Required? | Public/server-only | Used by | DEVELOP value source | Risk |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | **Mandatory** | Public (build + runtime) | Supabase client/server, `Dockerfile.develop`, `deploy-develop.yml` | New DEVELOP Supabase project URL | **CRITICAL** if prod |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Mandatory** | Public (build + runtime) | Supabase client/server, `Dockerfile.develop`, `deploy-develop.yml` | New DEVELOP Supabase anon key | **CRITICAL** if prod |
| `SUPABASE_SERVICE_ROLE_KEY` | **Mandatory** | Server-only (runtime) | `src/lib/supabase/admin.ts`, `deploy-develop.yml` | New DEVELOP Supabase service role key | **CRITICAL** if prod |
| `NEXT_PUBLIC_APP_URL` | **Mandatory** | Public (build + runtime) | OAuth redirects, `env-validation.mjs`, `docker-compose.develop.yml` | `https://develop.controlmanager.cloud` | **HIGH** if prod host |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional/Payments | Public (build + runtime) | `Dockerfile.develop`, Stripe client | Stripe **Test** publishable key (`pk_test_...`) | **HIGH** if live key |
| `STRIPE_SECRET_KEY` | Optional/Payments | Server-only | `src/app/actions/stripe.ts`, `/api/checkout/*` | Stripe **Test** secret key (`sk_test_...`) | **CRITICAL** if live key |
| `STRIPE_WEBHOOK_SECRET` | Optional/Payments | Server-only | `/api/webhook` | Stripe **Test** webhook secret (`whsec_...`) | **HIGH** if prod |
| `CRON_SECRET` | Recommended | Server-only | `/api/cron/*` | Isolated random secret for DEVELOP | **MEDIUM** |
| `INTERNAL_API_SECRET` | Recommended | Server-only | `/api/internal/*` | Isolated random secret for DEVELOP | **MEDIUM** |
| `RESEND_API_KEY` | Optional/Email | Server-only | `/api/email/send` | Resend test/sandbox key or omitted | **HIGH** (real emails) |
| `DEFAULT_FROM_EMAIL` | Optional/Email | Server-only | Email sender | Non-prod sender (e.g. `dev@...`) | **LOW** |
| `ADMIN_EMAIL` | Optional/Email | Server-only | Admin notifications | Developer/test email | **LOW** |
| `NOTION_TOKEN` / `NOTION_M2M_SECRET` | Optional/Notion | Server-only | `/api/admin/notion/*`, `/api/notion/sync` | Test Notion integration or disabled (`NOTION_M2M_ENABLED=false`) | **HIGH** if prod workspace |
| `GOOGLE_PRIVATE_KEY` / `GOOGLE_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_CALENDAR_ID` | Optional/Calendar | Server-only | `src/lib/google-calendar.ts` | Test calendar or omitted | **MEDIUM** |
| `GOOGLE_API_KEY` / `GOOGLE_AI_API_KEY` / `OPENAI_API_KEY` | Optional/AI | Server-only | AI routes | Dev/test keys or omitted | **LOW** |
| `AEMET_API_KEY` / `EUSKALMET_*` / `IOT_API_KEY` / `WIND_SENSOR_API_KEY` | Optional/Weather-IoT | Server-only | `/api/weather`, `/api/iot/wind` | Test keys or omitted | **LOW** |
| `FIREBASE_PROJECT_ID` / `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | Optional/Legacy | Server-only | `src/lib/firebase-admin.ts` | Omitted unless Firebase used | **LOW** |

---

## 5. Production / DEVELOP Isolation Analysis

**Verified Isolation Boundaries:**
- `deploy-develop.yml` rejects symlinks, rejects `.env.production` / `.env`, rejects `xbledhifomblirxurtyv`, and rejects production app URLs.
- `Dockerfile.develop` deletes any `.env*` files before building and runs `assertValidDevelopSupabaseEnv` + `assertValidDevelopAppUrl` at build time.
- `docker-compose.develop.yml` routes `Host(\`develop.controlmanager.cloud\`)` with `X-Robots-Tag: noindex, nofollow`.

**Missing Isolation Boundaries (Risks if misconfigured in `../.env.develop`):**
- **Stripe:** No automated guard prevents putting `sk_live_...` or `pk_live_...` in `.env.develop`.
- **Resend / Email:** No automated guard prevents sending real emails to users if production `RESEND_API_KEY` is used.
- **Notion / Google Calendar:** No automated guard prevents writing to production Notion databases or calendars if production tokens are copied.

---

## 6. VPS and Docker Deployment Analysis

- **Expected `.env.develop` path:** `$(dirname "$REF_APP_DIR")/.env.develop` (referenced as `../.env.develop` from `getxo-develop`).
- **VPS Access:** **Unverified** from local Windows workspace (no SSH access to VPS; read-only mission). Whether `.env.develop` or `.env.staging` exists elsewhere on the VPS cannot be confirmed locally.
- **Deploy Script Readiness:** `deploy-develop.yml` and `docker-compose.develop.yml` are ready to build and deploy `web-develop` as soon as `../.env.develop` is provisioned with valid, non-production credentials.

---

## 7. Database and Migration Readiness

- **Migrations:** `supabase/migrations/` contains **121 SQL files** (`20240101000000_fix_missing_cursos.sql` to `20260404000002_phase33m29_horas_navegacion_grants.sql`). Note: two files share timestamp `20240101000003` (`20240101000003_academia_fase3_evaluacion.sql` and `20240101000003_fix_phase2_rls.sql`).
- **Seed Data Gap:** `supabase/config.toml` points `[db.seed] sql_paths` to `./seed.sql`, which **does not exist**. Seed files are instead located in `supabase/seeds/` (14 files).
- **Readiness:** A fresh Supabase DEVELOP project can be initialized via `supabase db push` (or `supabase migration up`), followed by manual/scripted execution of `supabase/seeds/*.sql` if seed data is needed.

---

## 8. Confirmed Findings vs. Assumptions

- **Confirmed:** Production ref is `xbledhifomblirxurtyv`; no DEVELOP Supabase ref exists in repo; `../.env.develop` is required by `deploy-develop.yml`; `supabase/seed.sql` is missing.
- **Unverified (VPS):** Exact contents/existence of `.env.staging` and whether `getxo-web-develop` currently runs with an old/stale env on the VPS.

---

## 9. Security Risks

1. **Accidental Live Stripe / Email / Notion:** Copying non-Supabase production keys into `.env.develop` would affect real customers/systems.
2. **Duplicate Migration Timestamp (`20240101000003`):** Could cause ordering ambiguity if not handled consistently by Supabase CLI.

---

## 10. Recommended Architecture

- **Production:** Keep independent production Supabase (`xbledhifomblirxurtyv`), live Stripe, live Resend, `getxobelaeskola.com`.
- **DEVELOP:** Create a **new independent Supabase project** (`getxobelaeskola-develop`), use Stripe **Test Mode** (`sk_test_` / `pk_test_`), non-prod Resend/email, `NOTION_M2M_ENABLED=false`, and `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`.
- **Staging:** Leave `docker-compose.staging.yml` (`getxo-web-staging` on `127.0.0.1:3005`) untouched for now.
- **Shared VPS Infra:** Preserve N8n, PostgreSQL, Redis, and Qdrant untouched.

---

## 11. Exact Implementation Sequence

1. Create a new Supabase project (`getxobelaeskola-develop`) in Supabase Dashboard.
2. Link local CLI (`supabase link --project-ref <NEW_DEV_REF>`) and push migrations (`supabase db push`).
3. Apply required seed files from `supabase/seeds/` if needed for testing.
4. Configure Auth redirect URLs in the new Supabase project to `https://develop.controlmanager.cloud/**`.
5. On the VPS, create `../.env.develop` (regular file, `chmod 600`) with the new DEVELOP Supabase keys, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`, Stripe test keys, and isolated `CRON_SECRET` / `INTERNAL_API_SECRET`.
6. Re-run `Deploy Getxo Bela Eskola (develop) → VPS`.

---

## 12. Estimated Engineering Hours

- **Supabase DEVELOP project creation + migrations + auth config:** ~1.5 hours
- **VPS `../.env.develop` provisioning + re-deploy + smoke test:** ~1.0 hour
- **Total:** **~2.5 hours**

---

## 13. Remaining Blockers

1. **No Supabase DEVELOP project exists** (must be created).
2. **`../.env.develop` missing/empty on VPS** (must be created).

---

## 14. Required User Decisions

1. Confirm creation of a new Supabase project (`getxobelaeskola-develop`) under your Supabase organization.
2. Confirm whether `supabase/seeds/` data should be loaded into DEVELOP.
3. Confirm Stripe Test Mode keys and whether Resend/Notion/Google Calendar should be enabled or omitted in DEVELOP.

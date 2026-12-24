# PHASE 10.12 — CONTROLLED PRODUCTION DEPLOYMENT & VERIFIED CUTOVER REPORT

**Project:** Getxo Bela Eskola  
**Repository:** `https://github.com/ibaitelexfree-creator/agenc-ia.git`  
**Branch:** `fix/cron-security-and-reliability`  
**Release Candidate Commit:** `fe9a12935d5c3d8769be72d7ca4971fcd74bfa6f`  
**Previous Production Baseline:** `304371a6`  
**Production Host / Target:** Hostinger VPS `76.13.52.6` / container `getxo-bela-prod`  
**Production Domain:** `https://getxobelaeskola.com`  
**Supabase Project:** `xbledhifomblirxurtyv.supabase.co`  
**Timestamp:** 2026-11-28T02:30:30+07:00  
**Current Gate Status:** GATE A COMPLETED (Inspection & Pre-Deployment Audit) — AWAITING USER APPROVAL  

---

## 1. GATE A — PRE-DEPLOYMENT INSPECTION REPORT

### 1.1 Git Commit and Working Tree
- **Target Release Candidate:** `fe9a12935d5c3d8769be72d7ca4971fcd74bfa6f`
- **Lineage Verification:** Verified descendant of `1044f3a0` and baseline `304371a6`.
- **Working Tree Cleanliness:** Untracked files in local tree are strictly audit documentation files (`PHASE_10_10_FINAL_FORENSIC_AUDIT.md`, `PHASE_10_11_FINAL_DEPLOYMENT_BLOCKERS.md`) and local development compose files. No modifications to tracked application source code.

### 1.2 Current Production Image & Container Status (VPS 76.13.52.6)
- **Container Name:** `getxo-bela-prod`
- **Current Running Image Tag:** `getxobelaeskola-prod:304371a6`
- **Network Attachment:** `n8n_default` (external network)
- **Traefik Routing:** Handled by Traefik on Hostinger VPS; route rules point `getxobelaeskola.com` and `www.getxobelaeskola.com` to port 3000.
- **Current Live Public State:**
  - `https://getxobelaeskola.com` -> `HTTP 307` -> `/es/` -> `HTTP 200 OK` (Healthy)
  - `https://www.getxobelaeskola.com` -> `HTTP 307` -> `/es/` -> `HTTP 200 OK` (Healthy)
  - `https://getxobelaeskola.com/api/health/` -> `HTTP 200 OK` `{"status":"ok","timestamp":"2026-11-27T19:29:37.350Z"}`
  - Locales `/es/`, `/eu/`, `/en/`, `/fr/` -> All respond with `HTTP 200 OK`.

### 1.3 Docker Compose Configuration Review (`docker-compose.prod.yml`)
- **Service Name:** `web`
- **Image Directive:** `image: ${PROD_IMAGE:-getxobelaeskola-prod:304371a6}`
- **Fallback Tag:** Retains baseline `304371a6` by default.
- **Dynamic Tag Override:** Verified. Setting `PROD_IMAGE="getxobelaeskola-prod:fe9a1293"` targets the candidate image cleanly.
- **Environment File:** `.env.production` mounted at runtime.

### 1.4 Supabase Live Migration State (Target: `xbledhifomblirxurtyv.supabase.co`)
Direct live probe results against the Supabase REST API:
1. **Migration 0 (`20261128000000_cron_weather_alerts_dedup.sql`):**
   - Query: `GET /rest/v1/processed_weather_alerts`
   - Result: `HTTP 404 (PGRST205: Could not find the table 'public.processed_weather_alerts')`.
   - **Status:** **NOT YET APPLIED** (Confirmed ready to apply).
2. **Migration 1 (`20261128000001_cron_newsletter_lock.sql`):**
   - Query: `GET /rest/v1/newsletters?select=locked_by,lease_expires_at`
   - Result: `HTTP 400 (42703: column newsletters.locked_by does not exist)`.
   - Table `public.newsletters` exists (`HTTP 200` on baseline columns).
   - **Status:** **NOT YET APPLIED** (Confirmed ready to apply).
3. **Migration 2 (`20261128000002_weekly_challenges_complete.sql`):**
   - Query: `POST /rest/v1/rpc/get_or_create_weekly_challenge`
   - Result: `HTTP 404 (PGRST202: Could not find the function in schema cache)`.
   - Prerequisite `public.profiles` exists (`HTTP 200`).
   - **Status:** **NOT YET APPLIED** (Confirmed ready to apply).

### 1.5 Rollback Availability
- Baseline image `getxobelaeskola-prod:304371a6` is the currently running image on production.
- Rollback command is verified:
  ```bash
  PROD_IMAGE="getxobelaeskola-prod:304371a6" \
  docker compose -f docker-compose.prod.yml up -d --no-deps web
  ```
- Because all 3 migrations are purely additive (`IF NOT EXISTS`, nullable columns), **the baseline image `304371a6` remains 100% compatible with the database even after migrations are applied**.

### 1.6 Build-Time Variable Availability
- Build arguments required:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `NEXT_PUBLIC_APP_URL`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- All public variables are verified present in `.env.production` and fallback definitions in `next.config.mjs`.

### 1.7 Cron Schedulers & Resend Status
- **Cron Schedulers:** **STRICTLY DISABLED**. No crontabs, Docker cron containers, or external triggers active.
- **Resend:** Domain DNS and API keys not active for cron dispatch. System remains in defensive hold.

---

## 2. APPROVAL GATES CHECKLIST

| Gate | Description | Status | Evidence / Notes |
|---|---|---|---|
| **Gate A** | Pre-Deployment Inspection | **COMPLETED** | Verified live site (HTTP 200/307), Git candidate `fe9a1293`, clean lineage, and rollback availability (`304371a6`). |
| **Gate B** | Database Migrations Execution | **IN PROGRESS (AUTHORIZED)** | User authorized Gate B. Migrations ready for execution in Supabase SQL Editor. Live probes ready. |
| **Gate C** | Docker Image Build | **PENDING GATE B VERIFICATION** | Build `getxobelaeskola-prod:fe9a1293` with `--build-arg`. |
| **Gate D** | Production Container Recreation | **PENDING USER APPROVAL** | `docker compose -f docker-compose.prod.yml up -d --no-deps web`. |
| **Gate E** | Post-Deployment Smoke Verification | **PENDING** | Automated validation of `/api/health/` and localized routes. |
| **Gate F** | Rollback | **STANDBY (READY IF NEEDED)** | Verified command using baseline `304371a6`. |

---

## 3. PROPOSED EXECUTION PLAN (UPON APPROVAL)

### Phase 1: Database Migrations (Gate B)
Execute via Supabase SQL Editor:
1. `apps/getxobelaeskola-web/supabase/migrations/20261128000000_cron_weather_alerts_dedup.sql`
2. `apps/getxobelaeskola-web/supabase/migrations/20261128000001_cron_newsletter_lock.sql`
3. `apps/getxobelaeskola-web/supabase/migrations/20261128000002_weekly_challenges_complete.sql`

*Verification:* REST queries to `processed_weather_alerts`, `newsletters` columns, and `get_or_create_weekly_challenge` RPC.

### Phase 2: Docker Build (Gate C)
On Hostinger VPS:
```bash
cd /opt/getxo-production/repo
git fetch origin fix/cron-security-and-reliability
git checkout fe9a12935d5c3d8769be72d7ca4971fcd74bfa6f

cd /opt/getxo-production/repo/apps/getxobelaeskola-web
export $(grep -E '^NEXT_PUBLIC_' .env.production | xargs)

docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL}" \
  --build-arg NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY}" \
  --build-arg NEXT_PUBLIC_APP_URL="https://getxobelaeskola.com" \
  --build-arg NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="${NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}" \
  -t getxobelaeskola-prod:fe9a1293 \
  -f Dockerfile .
```

### Phase 3: Container Recreation (Gate D)
```bash
PROD_IMAGE="getxobelaeskola-prod:fe9a1293" \
docker compose -f docker-compose.prod.yml up -d --no-deps web
```

### Phase 4: Post-Deployment Smoke Tests (Gate E)
- Container inspect `getxo-bela-prod` -> State: healthy.
- `curl -s https://getxobelaeskola.com/api/health/` -> HTTP 200 `{"status":"ok"}`.
- Smoke test public localized routes: `/es/`, `/eu/`, `/en/`, `/fr/`.

# PHASE 04 — MASTER HANDOVER REPORT

**Host:** `srv1368175` (Ubuntu 24.04.3 LTS)  
**Final Acceptance Decision:** **DIAGNOSIS COMPLETE — READY FOR AUTHORIZATION**  
**Root Cause:** `DATABASE_URL` is missing from `/opt/getxo-sailing/.env`, causing `pg.Client` to default to `localhost:5432` (`ECONNREFUSED`).  
**Recommended Action:** Add the Getxo Bela Eskola Supabase `DATABASE_URL` to `/opt/getxo-sailing/.env` (no restarts required, zero data-loss risk).

---

# PHASE 04 — WORKSTREAM A: DATABASE DEPENDENCY FORENSICS

## 1. Script Inspection (`/opt/getxo-sailing/scripts/sync-environmental-data.js`)
- **Connection:** Uses `pg.Client({ connectionString: process.env.DATABASE_URL, ssl: isLocal ? false : { rejectUnauthorized: false } })` loaded via `require('dotenv').config()`.
- **Tables written:**
  - `api_cache` (`key`, `data`, `updated_at`) — `INSERT ... ON CONFLICT (key) DO UPDATE` for keys `weather_current`, `euskalmet_alerts`, `aemet_coastal_forecast`, `sea_state`.
  - `weather_history` (`station`, `wind_speed`, `wind_gust`, `wind_direction`, `temperature`, `timestamp`) — `INSERT`.
- **Extensions/Transactions:** No PostGIS or special extensions required. No explicit transactions or retry logic.

## 2. Configuration Inspection
- `/opt/getxo-sailing/.env` contains `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `IOT_API_KEY`, `INTERNAL_API_SECRET`, `EUSKALMET_PRIVATE_KEY`.
- **`DATABASE_URL` is MISSING from `/opt/getxo-sailing/.env` and `/opt/getxo-sailing/.env.local`.**
- Because `process.env.DATABASE_URL` is `undefined`, `pg.Client` defaults to `localhost:5432` (`127.0.0.1:5432` and `::1:5432`), causing `AggregateError [ECONNREFUSED]`.

## 3. PostgreSQL Services on VPS
| Candidate | Exists | Running | Database identified | Suitable |
|---|---|---|---|---|
| Local host PostgreSQL (`127.0.0.1:5432`) | No | No | No | No |
| `n8n-postgres` (`postgres:15`) | Yes | Yes | n8n internal | **NO (Protected)** |
| `postgres_evolution` (`postgres:15-alpine`) | Yes | Yes | Evolution API | **NO (Protected)** |
| Remote Supabase PostgreSQL (`NEXT_PUBLIC_SUPABASE_URL`) | Yes | Yes | Getxo Bela Eskola DB (`api_cache`, `weather_history`) | **YES (Intended DB)** |


---

# PHASE 04 — WORKSTREAM B: PHASE 02 CHANGE IMPACT ANALYSIS

## Findings
- Phase 02 removed `jules-orchestrator`, `orchestrator_db`, `cerebro`, `manafish`, `inmobiliaria`, `mission-control`, and `ollama`.
- **Did Phase 02 break the environmental cron?** **NO.**
- `sync-environmental-data.js` has **zero** dependency on Jules Orchestrator, `orchestrator_db`, Redis, or Qdrant.
- The failure is caused solely by `DATABASE_URL` being absent from `/opt/getxo-sailing/.env`, which causes `pg.Client` to fall back to `127.0.0.1:5432`.


---

# PHASE 04 — WORKSTREAM C: DATA INTEGRITY AND RECOVERY OPTIONS

## Findings
- `/opt/getxo-sailing/logs/sync.log` is rotated daily (`tail -n 5000`) and currently shows `ECONNREFUSED ::1:5432 / 127.0.0.1:5432` on every 5-minute run.
- Historical environmental data resides in the remote **Supabase PostgreSQL** database used by Getxo Bela Eskola (`api_cache` and `weather_history` tables).

## Recovery Assessment
| Recovery Option | Safety | Reliability | Complexity | Long-Term Maintainability | Recommendation |
|---|---:|---:|---:|---:|---|
| 1. Add Supabase `DATABASE_URL` to `/opt/getxo-sailing/.env` | 9.5 | 9.5 | 9.5 | 9.5 | **RECOMMENDED** |
| 2. Restore Phase 02 `orchestrator_db` backup | 2.0 | 1.0 | 3.0 | 1.0 | Reject (40-byte empty backup, wrong DB) |
| 3. Deploy new local Postgres container | 6.0 | 7.0 | 4.0 | 5.0 | Reject (splits data from Supabase prod app) |
| 4. Reuse n8n/Evolution Postgres | 1.0 | 2.0 | 3.0 | 1.0 | Reject (violates isolation & protection rules) |


---

# PHASE 04 — WORKSTREAM D: SAFE RECOVERY DESIGN

## Recommended Solution: Option 1 — Configure `DATABASE_URL` in `/opt/getxo-sailing/.env`
- **What must change:** Add `DATABASE_URL="<supabase_postgres_connection_string>"` to `/opt/getxo-sailing/.env` (and `AEMET_API_KEY` if desired).
- **Affected files:** `/opt/getxo-sailing/.env` only.
- **Restarts required:** **None** (the cron invokes `node` fresh every 5 minutes).
- **Estimated execution time:** < 2 minutes.
- **Data-loss risk:** **Zero** (uses `ON CONFLICT (key) DO UPDATE` on `api_cache` and `INSERT` on `weather_history`).
- **Rollback plan:** Remove the added `DATABASE_URL` line from `/opt/getxo-sailing/.env`.


---

# PHASE 04 — WORKSTREAM E: SCRIPT RELIABILITY REVIEW

## Read-Only Code Review (`/opt/getxo-sailing/scripts/sync-environmental-data.js`)
- **Error Handling:** Top-level `try/catch/finally` ensures `client.end()` is called, preventing hung connections.
- **Connection Timeout & Retry:** No `connectionTimeoutMillis` configured on `pg.Client`, and no retry logic on transient network/API errors.
- **Concurrency:** No lockfile (`flock`), though external HTTP fetches (`fetch`) are fast enough that 5-minute overlaps are unlikely unless a network call hangs.
- **Recommendations (for future authorized update):** Add `connectionTimeoutMillis: 10000` to `pg.Client` and wrap `cron` with `flock -n /tmp/getxo-env-sync.lock`.


---

# PHASE 04 — WORKSTREAM F: OPERATIONAL VERIFICATION

## Current State
- **Cron:** `*/5 * * * * cd /opt/getxo-sailing && /usr/bin/node scripts/sync-environmental-data.js >> /opt/getxo-sailing/logs/sync.log 2>&1` (Active).
- **Node.js:** `v20.20.0` (`/usr/bin/node`).
- **Script:** `/opt/getxo-sailing/scripts/sync-environmental-data.js` exists (`-rwxrwxrwx ubuntu:ubuntu`, 9,622 bytes).
- **Log:** `/opt/getxo-sailing/logs/sync.log` exists (`-rw-r--r-- root:root`, 439,484 bytes, last modified `Dec 20 11:15`).
- **Disk Space:** 37 GB free on `/` (63% used).


---

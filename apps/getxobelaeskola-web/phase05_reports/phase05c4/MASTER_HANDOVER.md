# MASTER HANDOVER — GETXO BELA ESKOLA ENVIRONMENTAL CRON RECOVERY

**Generated:** 2026-12-20 22:11 +07  
**Host:** `srv1368175` (Ubuntu 24.04.3 LTS)  
**Database:** Supabase Cloud project `xbledhifomblirxurtyv` (`aws-1-eu-west-1.pooler.supabase.com:5432`, PostgreSQL 17.6)  
**Current Phase:** Phase 05C.4 — SQL v3 Runner Preparation & Master Handover  
**Gate Decision:** **PASS — READY FOR EXPLICIT EXECUTION APPROVAL**  

---

## A. Executive Summary
- **Overall Project Objective:** Clean up, secure, and verify `srv1368175`, and recover the Getxo Bela Eskola 5-minute environmental data synchronization cron (`/opt/getxo-sailing/scripts/sync-environmental-data.js`) without disturbing any protected service.
- **Current Status:** All forensic audits, schema inspections, pre-flight checks, local serialization tests, and the one-shot SQL v3 runner + post-execution verifier are **complete and validated**. **No DDL has been executed**, and **no VPS configuration (`.env`, cron, script) has been modified**.
- **Current Gate Decision:** **PASS — READY FOR EXPLICIT EXECUTION APPROVAL** (Phase 05C.4).
- **Completed:** Phases 01–04, 05A, 05B, 05C.1, 05C.2, 05C.3, and 05C.4 runner preparation.
- **Remaining:** (1) User authorization & execution of `PHASE_05C3_FINAL_v3.sql` via `/tmp/phase05c4-runner.js`; (2) Read-only post-verification via `/tmp/phase05c4-postverify.js`; (3) Separate authorization to add `DATABASE_URL` to `/opt/getxo-sailing/.env` and deploy the 1-line `JSON.stringify(alerts)` fix; (4) End-to-end cron verification.

---

## B. Project Scope & Absolute Protection Rules
- **In Scope:** Recovering `/opt/getxo-sailing/scripts/sync-environmental-data.js` by creating `public.api_cache` and `public.weather_history` in Supabase `xbledhifomblirxurtyv`, configuring `DATABASE_URL` in `/opt/getxo-sailing/.env`, and fixing `euskalmet_alerts` array serialization.
- **Protected Services (Untouched):**
  - **n8n:** `n8n-n8n-1`, `n8n-n8n-worker-1`, `n8n-postgres`, `redis`, `n8n-traefik-1`, `n8n-import`, `/docker/n8n`, workflows, credentials, volumes, networks.
  - **Evolution API:** `evolution_api`, `postgres_evolution`, `redis_evolution`.
  - **Qdrant:** `qdrant-independent` (`127.0.0.1:6335/6336`), `/opt/qdrant`, `/root/getxobelaeskola/data/qdrant` (326 MB), `/opt/antigravity/qdrant` (1.7 GB).
  - **Getxo Bela Eskola:** Production (`getxo-web`), DEVELOP (`getxo-web-develop`), Staging (`getxo-web-staging`), Traefik, and existing tables `public.weather_logs` and `public.processed_weather_alerts`.
  - **Environmental Cron:** `*/5 * * * * cd /opt/getxo-sailing && /usr/bin/node scripts/sync-environmental-data.js >> /opt/getxo-sailing/logs/sync.log 2>&1`

---

## C. Infrastructure
- **VPS:** `srv1368175`, Ubuntu 24.04.3 LTS, 7.9 GiB RAM (3.1 GiB used), 96 GB disk (60 GB used, 37 GB free).
- **Docker:** 15 containers total (12 running, 3 exited: `qdrant-standalone`, `qdrant`, `n8n-import`).
- **UFW:** Active; incoming `22/tcp`, `80/tcp`, `443/tcp` only. All DB/app ports bound to `127.0.0.1`.
- **Supabase Cloud:** Project `xbledhifomblirxurtyv`, Session Pooler `aws-1-eu-west-1.pooler.supabase.com:5432`, DB `postgres`, user `postgres.xbledhifomblirxurtyv`, TLS required.
- **Note:** Both `getxo-web` (Prod) and `getxo-web-develop` (DEVELOP) currently point to `https://xbledhifomblirxurtyv.supabase.co`.

---

## D. Complete Phase History
| Phase | Objective | Key Evidence & Result | Gate Decision |
|---|---|---|---|
| **01** | Forensic inventory | Baseline VPS & Docker inventory | Complete |
| **02** | Controlled VPS cleanup | Removed unused apps (Jules, Cerebro, Manafish, etc.); created backups in `/root/backups/phase02_2026-12-20/` | Complete |
| **03** | Final forensic verification | Reconciled 15 containers (12 up, 3 exited); Qdrant auth & vector test PASS; UFW PASS; **Cron FAIL (`ECONNREFUSED 127.0.0.1:5432`)** | CONDITIONAL PASS |
| **04** | Cron failure diagnosis | `DATABASE_URL` missing from `/opt/getxo-sailing/.env`; `pg.Client` defaulted to `localhost:5432`; zero Jules dependency | DIAGNOSIS COMPLETE |
| **05A / 05A.2** | DB URL discovery | Identified Remote Supabase Cloud `xbledhifomblirxurtyv`; no DB password stored on VPS | PARTIALLY IDENTIFIED |
| **05B** | Live schema audit | Auth PASS (PG 17.6); **neither `api_cache` nor `weather_history` exists**; `20260218203000` unapplied | CONDITIONAL PASS (audit) / FAIL (cron) |
| **05C.1** | Inspect `weather_logs` & `processed_weather_alerts` | Neither can substitute for `api_cache` or `weather_history`; `weather_logs` lacks `station` & `timestamp` | CONDITIONAL PASS |
| **05C.2** | SQL design review | Designed atomic, idempotent SQL; identified `euskalmet_alerts` array-to-`jsonb` bug | CONDITIONAL PASS |
| **05C.3** | Pre-flight & SQL v3 | Pre-flight PASS (16/16 sections, 0 locks, `pg_default_acl` confirmed); SQL v3 adds PG17 `MAINTAIN` check; local serialization test PASS | CONDITIONAL PASS |
| **05C.4** | Runner preparation | SQL v3 verified; runner & post-verifier staged on VPS, syntax-checked, dry-run & tamper-tested | **PASS — READY FOR EXPLICIT EXECUTION APPROVAL** |

---

## E. Database Architecture
- **Existing Tables (Untouched):**
  - `public.weather_logs` (46 rows, IoT sensor target for `/api/tools/wind`, lacks `station` and `timestamp`).
  - `public.processed_weather_alerts` (0 rows, alert deduplication).
- **Missing Target Tables (To Be Created by SQL v3):**
  - `public.api_cache`: `key text PRIMARY KEY`, `data jsonb NOT NULL`, `updated_at timestamptz NOT NULL DEFAULT now()`.
  - `public.weather_history`: `id uuid PRIMARY KEY DEFAULT gen_random_uuid()`, `"timestamp" timestamptz NOT NULL DEFAULT now()`, `station text`, `wind_speed double precision`, `wind_gust double precision`, `wind_direction double precision`, `temperature double precision`, `pressure double precision`, `tide_height double precision`, `visibility double precision`, `condition text`, `created_at timestamptz DEFAULT now()`, plus `idx_weather_history_timestamp` (`"timestamp" DESC`).
- **Roles & Privileges:**
  - `postgres`: `ALL` (cron writer & owner, `BYPASSRLS=true`).
  - `service_role`: `SELECT` only (Next.js `createAdminClient()` reader, `BYPASSRLS=true`).
  - `PUBLIC`, `anon`, `authenticated`: **NO privileges** (including `TRUNCATE`, `MAINTAIN`, `REFERENCES`, `TRIGGER`).
  - **RLS:** Enabled on both tables with **no public policies** (default deny).
- **Migration History Warning:** Remote `schema_migrations` has 3 versions not in local repo (`20260315153235`, `20260315170000`, `20260315170001`) and lacks `20260218203000`. Do NOT run `supabase db push` or `migration repair` automatically.

---

## F. SQL v3
- **File:** `phase05_reports/phase05c3/PHASE_05C3_FINAL_v3.sql` (staged at `/tmp/PHASE_05C3_FINAL_v3.sql`, 6,760 bytes)
- **SHA-256:** `ce4526fcf6b0f8e6273a414c5688e0255089d38f9658565b85f2669330b3446c`
- **Properties:** Single `BEGIN ... COMMIT` transaction; `SET LOCAL lock_timeout = '5s'`, `statement_timeout = '30s'`; idempotent (`IF NOT EXISTS`, `REVOKE ALL`, `GRANT`); self-verifies RLS and all 8 PG17 privileges (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`) before `COMMIT`, rolling back completely on any failure.

---

## G. Environmental Cron Failure
- **Cron:** `*/5 * * * * cd /opt/getxo-sailing && /usr/bin/node scripts/sync-environmental-data.js >> /opt/getxo-sailing/logs/sync.log 2>&1`
- **Root Cause:** (1) `DATABASE_URL` missing in `/opt/getxo-sailing/.env` -> `ECONNREFUSED 127.0.0.1:5432`; (2) Target tables `public.api_cache` and `public.weather_history` missing in Supabase `xbledhifomblirxurtyv`.
- **Impact:** `/api/weather` falls back to live/simulated data; `history` and `alerts` return empty.

---

## H. Serialization Bug (`euskalmet_alerts`)
- **Original (Line 51):** `['euskalmet_alerts', alerts]` -> `pg` converts JS array to PostgreSQL array literal (`{}` or invalid JSON), failing `jsonb` insert when alerts exist.
- **Proposed (Line 51):** `['euskalmet_alerts', JSON.stringify(alerts)]` -> Tested locally with `pg@8.19.0` (ALL LOCAL TESTS PASSED).
- **Status:** **NOT DEPLOYED** (requires separate explicit authorization after SQL execution and `.env` update).

---

## I. Security & Reliability
- **Backup:** User explicitly confirmed Supabase backup is restorable.
- **Pre-flight:** 16/16 checks PASS; 0 locks; `pg_default_acl` confirmed.
- **No-Change Guarantee:** Zero DDL executed; `.env`, cron, script, and all protected services untouched.

---

## J. Current Project Progress
- **Overall Project Completion:** **75%**
- **Infrastructure Cleanup & Verification (Phases 01–04):** **100%**
- **Database Preparation & Runner Validation (Phases 05A–05C.4):** **100%**
- **SQL Execution (Phase 05C.5):** **0%** (ready, awaiting explicit authorization)
- **Cron Recovery & Script Fix (Phase 05D):** **0%** (awaiting separate authorization)
- **Final Validation:** **0%**

---

## K. Remaining Work
1. **Execute SQL v3** (0.25h) — Requires `AUTORIZO LA EJECUCIÓN DE PHASE_05C3_FINAL_v3.sql` + 1 hidden password entry.
2. **Post-Execution Read-Only Verification** (0.25h) — Run `/tmp/phase05c4-postverify.js`.
3. **Configure `DATABASE_URL` & Deploy 1-Line Script Fix** (0.5h) — Requires separate authorization.
4. **End-to-End Cron & `/api/weather` Verification** (0.5h) — Observe 5-minute cron cycle and verify rows.

---

## L. Next Execution Instructions
- **Runner:** `/tmp/phase05c4-runner.js` (SHA-256: `9a2ec32177c85f3cff9397ec86e309c63f6fe7d76224364086da97c553367d11`)
- **Launch Command (after user authorization):**
  `cd /opt/getxo-sailing && NODE_PATH=/opt/getxo-sailing/node_modules node /tmp/phase05c4-runner.js`
- **Post-Verify Command (after execution):**
  `cd /opt/getxo-sailing && NODE_PATH=/opt/getxo-sailing/node_modules node /tmp/phase05c4-postverify.js`

---

## M. Exact Next Prompt
```text
AUTORIZO LA EJECUCIÓN DE PHASE_05C3_FINAL_v3.sql

He ejecutado /tmp/phase05c4-runner.js en el terminal interactivo de Hostinger y /tmp/phase05c4-postverify.js a continuación.
Recupera /tmp/phase05c4-run-result.json y /tmp/phase05c4-postverify.json, verifica que ambos tables existen con los permisos exactos y emite el Gate Result de Phase 05C.5.
```

---

## N. Evidence & Integrity (SHA-256)
- `PHASE_05C3_FINAL_v3.sql`: `ce4526fcf6b0f8e6273a414c5688e0255089d38f9658565b85f2669330b3446c`
- `phase05c4-runner.js`: `9a2ec32177c85f3cff9397ec86e309c63f6fe7d76224364086da97c553367d11`
- `phase05c4-postverify.js`: `237484a0e2fd5ff884196756036cc4c5a8fa5e689ca3d1b870c759bf5dd6e89d`
- `PHASE_05C4_POST_VERIFY.sql`: `5953adac92a7192459f888919beaea252e2a621e2e0221d705c2edb708bef43c`

---

## O. Phase 05C.4 — TLS Verification Failure Investigation (2026-12-20 22:15 +07)
- **Root Cause:** `/tmp/phase05c4-runner.js` checked `pg_stat_ssl WHERE pid=pg_backend_pid()`, which reports the **Supavisor-to-PostgreSQL** internal hop (`ssl = false`), NOT the **client-to-Supavisor** TLS hop.
- **Is TLS Active?** **YES** on the client-to-pooler hop (`c.connection.stream` is a `tls.TLSSocket` with `encrypted === true` via `ssl: { rejectUnauthorized: false }`).
- **Correction Prepared:** Created separate `phase05c4-runner-v2.js` (leaving `phase05c4-runner.js` untouched) which checks `c.connection.stream.encrypted === true` and logs `getProtocol()` / `getCipher()` plus `backend pg_stat_ssl` as informational.
- **SHA-256 (`phase05c4-runner-v2.js`):** `1f04f27f9ce650d34e9b0c46895c18eb906dd24959e0c37a3a90826a8524d39a`
- **Validation:** `node --check` PASS, `--dry-run` PASS (local and VPS). **No DDL executed; no protected resources modified.**
- **Next Command (requires explicit authorization):**
  `cd /opt/getxo-sailing && NODE_PATH=/opt/getxo-sailing/node_modules node /tmp/phase05c4-runner-v2.js`

---

## P. Phase 05C.5 — Execution & Post-Verification Results (2026-12-20 22:18 +07)
- **Execution (`phase05c4-runner-v2.js`):** **RESULT: COMMITTED** (`2026-12-20T15:16:36.452Z`).
  - Client-to-pooler TLS verified: `TLSv1.3 TLS_AES_256_GCM_SHA384`.
  - `afterState`: `api_cache` present, `weather_history` present, `open_transaction: false`.
- **Post-Verification (`phase05c4-postverify.js`):** **13/13 queries PASS**.
  - `public.api_cache` (3 cols, PK `key`) and `public.weather_history` (12 cols, PK `id`, index `idx_weather_history_timestamp`) created, `rls: true`, 0 policies, 0 rows.
  - Effective privileges: `postgres` = `ALL` (`arwdDxtm`); `service_role` = `SELECT` only (`r`); `anon` & `authenticated` = **NONE** (all 8 privileges `false`).
  - Existing tables `weather_logs` (46 rows, 10 cols) and `processed_weather_alerts` (0 rows, 8 cols) and `schema_migrations` (`20260315170001`) are **completely unchanged**.
- **Gate Decision:** **PASS — PHASE 05C.5 COMPLETE**
- **Overall Project Progress:** **85%** | **Remaining:** **~1.0 hour** (Phase 05D: add `DATABASE_URL` to `/opt/getxo-sailing/.env` + deploy 1-line `JSON.stringify(alerts)` fix, pending separate authorization).

---

## Q. Phase 05D — Controlled Cron Recovery & End-to-End Verification (2026-12-20 22:51 +07)
- **CA Certificate:** `/opt/getxo-sailing/certs/prod-ca-2021.crt` (`644 root:root`, SHA-256 `fc40e1f72f28002ae1ba45300a79c009acf4723fc0aac9a58ea97ff4e89dfe09`, X.509 fingerprint `80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA`).
- **Backups Created:**
  - `/root/backups/phase05d_2026-12-20/.env.bak` (`600 root:root`, SHA-256 `954c67bdfd6f515bedd086860a96a73eb98aed2e5edbdabe482f1a26ca38ac56`)
  - `/root/backups/phase05d_2026-12-20/sync-environmental-data.js.bak` (`777 ubuntu:ubuntu`, 9,622 bytes)
- **Changes Applied:**
  1. Added `DATABASE_URL` (1 entry, `600 root:root`) to `/opt/getxo-sailing/.env` pointing to `aws-1-eu-west-1.pooler.supabase.com:5432/postgres` with strict TLS (`rejectUnauthorized: true`, `ca: prod-ca-2021.crt`, `TLSv1.3 TLS_AES_256_GCM_SHA384`).
  2. Applied 1-line fix in `/opt/getxo-sailing/scripts/sync-environmental-data.js` (line 51): `['euskalmet_alerts', alerts]` -> `['euskalmet_alerts', JSON.stringify(alerts)]`.
- **Manual Sync (`15:46:42Z`):** `EXIT_CODE: 0`, `✅ Sincronización completada.`, `api_cache` (`weather_current`, `euskalmet_alerts` as `array`, `sea_state`) and `weather_history` (`1` row) persisted.
- **Natural 5-Minute Cron (`15:50:03Z`):** Confirmed in `/opt/getxo-sailing/logs/sync.log` (`✅ Sincronización completada.`). Cron entry unchanged.
- **Protected Services:** `n8n`, `Evolution API`, `Qdrant`, `Getxo` Prod/DEV/Staging, `Traefik`, `weather_logs`, `processed_weather_alerts`, and `schema_migrations` all untouched.
- **Non-blocking upstream note:** `EUSKALMET_PRIVATE_KEY` in `.env` logs `secretOrPrivateKey must be an asymmetric key when using RS256` (falls back to `0` alerts); `AEMET_API_KEY` is not set (skipped).
- **Final Gate Decision:** **PASS**
- **Overall Project Progress:** **100%** | **Remaining Engineering Hours:** **0h** (recovery complete).

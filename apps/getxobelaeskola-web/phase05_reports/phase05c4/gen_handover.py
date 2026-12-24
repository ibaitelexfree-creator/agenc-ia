import hashlib
from pathlib import Path

OUT = Path("phase05_reports/phase05c4")

SQL_SHA = "ce4526fcf6b0f8e6273a414c5688e0255089d38f9658565b85f2669330b3446c"
RUNNER_SHA = "9a2ec32177c85f3cff9397ec86e309c63f6fe7d76224364086da97c553367d11"
POSTVERIFY_SHA = "237484a0e2fd5ff884196756036cc4c5a8fa5e689ca3d1b870c759bf5dd6e89d"
POSTSQL_SHA = "5953adac92a7192459f888919beaea252e2a621e2e0221d705c2edb708bef43c"

master = f"""# MASTER HANDOVER — GETXO BELA ESKOLA ENVIRONMENTAL CRON RECOVERY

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
- **SHA-256:** `{SQL_SHA}`
- **Properties:** Single `BEGIN ... COMMIT` transaction; `SET LOCAL lock_timeout = '5s'`, `statement_timeout = '30s'`; idempotent (`IF NOT EXISTS`, `REVOKE ALL`, `GRANT`); self-verifies RLS and all 8 PG17 privileges (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, `MAINTAIN`) before `COMMIT`, rolling back completely on any failure.

---

## G. Environmental Cron Failure
- **Cron:** `*/5 * * * * cd /opt/getxo-sailing && /usr/bin/node scripts/sync-environmental-data.js >> /opt/getxo-sailing/logs/sync.log 2>&1`
- **Root Cause:** (1) `DATABASE_URL` missing in `/opt/getxo-sailing/.env` -> `ECONNREFUSED 127.0.0.1:5432`; (2) Target tables `public.api_cache` and `public.weather_history` missing in Supabase `xbledhifomblirxurtyv`.
- **Impact:** `/api/weather` falls back to live/simulated data; `history` and `alerts` return empty.

---

## H. Serialization Bug (`euskalmet_alerts`)
- **Original (Line 51):** `['euskalmet_alerts', alerts]` -> `pg` converts JS array to PostgreSQL array literal (`{{}}` or invalid JSON), failing `jsonb` insert when alerts exist.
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
- **Runner:** `/tmp/phase05c4-runner.js` (SHA-256: `{RUNNER_SHA}`)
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
- `PHASE_05C3_FINAL_v3.sql`: `{SQL_SHA}`
- `phase05c4-runner.js`: `{RUNNER_SHA}`
- `phase05c4-postverify.js`: `{POSTVERIFY_SHA}`
- `PHASE_05C4_POST_VERIFY.sql`: `{POSTSQL_SHA}`
"""

(OUT / "MASTER_HANDOVER.md").write_text(master, encoding="utf-8")

(OUT / "PHASE_05C4_SQL_REVIEW.md").write_text(
    f"# PHASE 05C.4 - SQL V3 REVIEW\n\n- **File:** `/tmp/PHASE_05C3_FINAL_v3.sql` (6,760 bytes)\n- **SHA-256:** `{SQL_SHA}`\n- **Verdict:** **PASS** — Single atomic `BEGIN...COMMIT` transaction, targets only `public.api_cache` and `public.weather_history`, revokes `PUBLIC/anon/authenticated`, grants `ALL` to `postgres` and `SELECT` only to `service_role`, verifies `MAINTAIN` and RLS.\n",
    encoding="utf-8"
)
(OUT / "PHASE_05C4_RUNNER_PREPARATION.md").write_text(
    f"# PHASE 05C.4 - RUNNER PREPARATION\n\n- **Runner:** `/tmp/phase05c4-runner.js` (`{RUNNER_SHA}`)\n- **Post-Verifier:** `/tmp/phase05c4-postverify.js` (`{POSTVERIFY_SHA}`)\n- **Post-Verify SQL:** `/tmp/PHASE_05C4_POST_VERIFY.sql` (`{POSTSQL_SHA}`)\n- **Validation:** `node --check` PASS, `--dry-run` PASS (no network, no `pg` loaded), tamper test PASS (exit 1 on modified SQL), `--sql-path` without `--dry-run` rejected (exit 2).\n",
    encoding="utf-8"
)
(OUT / "PHASE_05C4_GATE_RESULT.md").write_text(
    "# PHASE 05C.4 - GATE RESULT\n\n**Decision:** **PASS — READY FOR EXPLICIT EXECUTION APPROVAL**\n\n- SQL execution authorized: **NO**\n- Cron script correction authorized: **NO**\n- Changes made to DB/VPS/protected services: **NONE**\n",
    encoding="utf-8"
)

sums = [f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}" for p in sorted(OUT.iterdir()) if p.is_file() and p.name != "SHA256SUMS.txt" and p.name != "gen_handover.py"]
(OUT / "SHA256SUMS.txt").write_text("\n".join(sums) + "\n", encoding="utf-8")
print("Generated MASTER_HANDOVER.md + auxiliary reports")

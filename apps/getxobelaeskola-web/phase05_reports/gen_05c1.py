import hashlib
from pathlib import Path

OUT = Path("phase05_reports/phase05c1_final"); OUT.mkdir(parents=True, exist_ok=True)
HDR = ("Timestamp: 2026-12-20 21:55 +07 (inspection run 2026-12-20T14:48:35Z)\n"
       "Mode: READ-ONLY (BEGIN READ ONLY, SELECT/catalog only). No secrets.\n"
       "Evidence: phase05_reports/phase05c1-result.json (13,756 B; first line is an ls header from the SSH copy, JSON body intact)\n")

def write_pdf(md, path):
    lines = []
    for raw in md.splitlines():
        raw = raw.encode("latin-1", "replace").decode("latin-1")
        while len(raw) > 90: lines.append(raw[:90]); raw = raw[90:]
        lines.append(raw)
    pages = [lines[i:i+55] for i in range(0, max(1, len(lines)), 55)]
    objs = [b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
            f"2 0 obj << /Type /Pages /Kids [{' '.join(f'{4+i*2} 0 R' for i in range(len(pages)))}] /Count {len(pages)} >> endobj\n".encode(),
            b"3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj\n"]
    for i, pl in enumerate(pages):
        pid, cid = 4+i*2, 5+i*2
        s = ["BT /F1 9 Tf 40 760 Td 13 TL"] + ["(%s) Tj T*" % l.replace("\\","\\\\").replace("(","\\(").replace(")","\\)") for l in pl] + ["ET"]
        st = "\n".join(s).encode("latin-1")
        objs.append(f"{pid} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents {cid} 0 R >> endobj\n".encode())
        objs.append(f"{cid} 0 obj << /Length {len(st)} >> stream\n".encode() + st + b"\nendstream endobj\n")
    pdf = bytearray(b"%PDF-1.4\n"); offs = []
    for o in objs: offs.append(len(pdf)); pdf.extend(o)
    x = len(pdf)
    pdf.extend(f"xref\n0 {len(objs)+1}\n0000000000 65535 f \n".encode())
    for o in offs: pdf.extend(f"{o:010d} 00000 n \n".encode())
    pdf.extend(f"trailer << /Size {len(objs)+1} /Root 1 0 R >>\nstartxref\n{x}\n%%EOF\n".encode())
    path.write_bytes(pdf)

SQL = """-- PROPOSAL ONLY - NOT EXECUTED. Requires explicit user approval.
-- Target: Supabase project xbledhifomblirxurtyv (shared by production AND DEVELOP).
-- Take a Supabase backup/snapshot first. Pure additive DDL (CREATE only); no existing object is altered.
-- Column definitions for api_cache are INFERRED from sync-environmental-data.js and src/app/api/weather/route.ts.

BEGIN;

-- 1) weather_history (same as repo migration 20260218203000_weather_history.sql)
CREATE TABLE IF NOT EXISTS public.weather_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    station TEXT,
    wind_speed FLOAT,
    wind_gust FLOAT,
    wind_direction FLOAT,
    temperature FLOAT,
    pressure FLOAT,
    tide_height FLOAT,
    visibility FLOAT,
    condition TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_weather_history_timestamp ON public.weather_history (timestamp DESC);
ALTER TABLE public.weather_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public weather history access" ON public.weather_history FOR SELECT USING (true);

-- 2) api_cache (new; key must be unique for ON CONFLICT (key))
CREATE TABLE IF NOT EXISTS public.api_cache (
    key TEXT PRIMARY KEY,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.api_cache ENABLE ROW LEVEL SECURITY;
-- No public policy: the web app reads through the service-role admin client; the cron connects as role postgres (BYPASSRLS).

-- 3) Least privilege: Supabase default privileges would otherwise give anon/authenticated full DML (incl. TRUNCATE, which RLS does not govern).
REVOKE ALL ON public.api_cache FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.weather_history FROM anon, authenticated;

COMMIT;

-- ROLLBACK (only if nothing valuable was written yet):
--   DROP TABLE IF EXISTS public.api_cache;
--   DROP TABLE IF EXISTS public.weather_history;
-- Also register the migration history if using the Supabase CLI: supabase migration repair --status applied 20260218203000
"""

R = {}
R["PHASE_05C1_INSPECTION_REPORT"] = "# PHASE 05C.1 - INSPECTION REPORT (weather_logs, processed_weather_alerts)\n" + HDR + """
## Executive summary
Both tables exist in public, owned by postgres, RLS enabled (not forced). Neither can replace api_cache or weather_history.

## public.weather_logs (46 rows, estimated rows -1 = never analyzed)
| # | Column | Type | Null | Default |
|---|---|---|---|---|
| 1 | id | uuid | NO | gen_random_uuid() |
| 2 | created_at | timestamptz | NO | timezone('utc', now()) |
| 3 | wind_speed | float8 | YES | |
| 4 | wind_gust | float8 | YES | |
| 5 | wind_direction | float8 | YES | |
| 6 | tide_height | float8 | YES | |
| 7 | temperature | float8 | YES | |
| 8 | pressure | float8 | YES | |
| 9 | visibility | float8 | YES | |
| 10 | condition | text | YES | |
- Constraints: PRIMARY KEY (id) only. No UNIQUE, FK, CHECK. Incoming FKs: none. Triggers: none.
- Indexes: weather_logs_pkey only (no time index).
- RLS: enabled; policy "Permitir lectura de historicos" SELECT for public USING (true). No write policy.
- Grants: anon and authenticated hold ALL table privileges (incl. TRUNCATE, TRIGGER); service_role and postgres too. DML by anon/authenticated is blocked by RLS (no write policy) but TRUNCATE is not governed by RLS. WARNING.
- Role used by audit: postgres, BYPASSRLS true: can read/write regardless of policies.

## public.processed_weather_alerts (0 rows)
Columns: id uuid PK default gen_random_uuid(); alert_hash text NOT NULL; severity text NOT NULL; description text; status text NOT NULL default 'sent' (CHECK sent|failed|pending); expires_at timestamptz NOT NULL; sent_at timestamptz default now(); created_at timestamptz default now().
- Constraints: PK(id), UNIQUE(alert_hash) (uq_processed_weather_alerts_hash), CHECK status.
- Indexes: pkey, unique hash (duplicated by idx_processed_weather_alerts_hash, redundant), expires_at.
- RLS: enabled; policy "Service role full access" ALL for service_role. Grants: postgres and service_role only.
- Purpose: de-duplication of sent weather alerts (notification dedup). Unrelated to caching or history.

## Relationships
No foreign keys in or out for either table; no triggers. Both are standalone.

## Queries executed
pg_class (rels), information_schema.columns, pg_constraint (own and incoming FKs), pg_indexes, pg_policies, has_table_privilege, information_schema.role_table_grants, information_schema.triggers, pg_roles, SELECT count(*) on both tables.

## Results
Inspection complete: PASS.
"""
R["PHASE_05C1_COMPATIBILITY_MATRIX"] = "# PHASE 05C.1 - COMPATIBILITY MATRIX vs sync-environmental-data.js\n" + HDR + """
Script operations: (1) UPSERT api_cache(key,data,updated_at) ON CONFLICT (key) for weather_current, euskalmet_alerts, aemet_coastal_forecast, sea_state; (2) SELECT updated_at FROM api_cache WHERE key='aemet_coastal_forecast'; (3) INSERT weather_history(station, wind_speed, wind_gust, wind_direction, temperature, timestamp).

| Script need | weather_logs | processed_weather_alerts | Verdict |
|---|---|---|---|
| api_cache key column | none | none (alert_hash is different) | FAIL |
| api_cache data JSON column | none | none | FAIL |
| ON CONFLICT (key) unique | none | unique on alert_hash only | FAIL |
| weather_history.station | MISSING | n/a | FAIL |
| weather_history.timestamp | MISSING (created_at exists) | n/a | FAIL |
| wind_speed / wind_gust / wind_direction / temperature | present, float8 | n/a | PASS |
| Extra columns (pressure, tide_height, visibility, condition) | present, nullable | n/a | PASS |
| Write permission for cron role | postgres bypasses RLS, has INSERT | postgres has INSERT | PASS |
| Semantics | historical log, 46 rows of unknown origin | alert dedup | WARNING |

Reuse of weather_logs would require the script to change column names (station dropped, timestamp -> created_at) and would lose the station field; it would also mix 5-minute cron rows with 46 existing rows of unknown provenance. Duplicates risk: no unique constraint (same as proposed weather_history). Information-loss risk: station is discarded.
Verdict: neither table satisfies api_cache or weather_history. FAIL as replacement.
"""
R["PHASE_05C1_APP_IMPACT"] = "# PHASE 05C.1 - IMPACT ON src/app/api/weather/route.ts, PRODUCTION AND DEVELOP\n" + HDR + """
## Code facts (src/app/api/weather/route.ts)
- Reads api_cache (keys weather_current, euskalmet_alerts, sea_state) through createAdminClient (service role).
- If history=true reads weather_history ordered by timestamp desc limit 48.
- Falls back to live fetchWeatherData() / simulated Getxo values and default sea state when cache is empty. Error from missing table is not thrown by supabase-js; data is null and the code is null-safe.

## Effective impact today (deduced from code, not live-tested)
- Production and DEVELOP share the same Supabase project (same NEXT_PUBLIC_SUPABASE_URL), so both are affected identically.
- Weather endpoint stays up but degraded: it never serves cached data, always does a live fetch or simulated fallback, alerts list is empty (euskalmet alerts only come from cache), sea state is the hard-coded simulated default, history is empty.
- /api/tools/wind and the WindSensor component also reference these tables (not analyzed in depth here).
- Creating the tables will change behavior for BOTH environments at once as soon as the cron writes data. Positive effect expected; shared-database blast radius noted.
- weather_logs is not read by this route, so leaving it untouched has no app impact.

## Results
Impact assessed: PASS (static analysis). Live behavior: NOT VERIFIED.
"""
R["PHASE_05C1_ARCHITECTURE_RECOMMENDATION"] = "# PHASE 05C.1 - ARCHITECTURE RECOMMENDATION\n" + HDR + """
## Options
1. Reuse weather_logs for weather_history: REJECT. Missing station/timestamp, requires editing the script and the web route, loses data, mixes unknown rows.
2. Reuse processed_weather_alerts: REJECT (different purpose).
3. Create public.api_cache and public.weather_history exactly as the app and script already expect: RECOMMENDED. No code change, matches repo migration 20260218203000, reversible, additive.
4. Change script and app to other tables: REJECT (larger change, two code bases, shared DB).

## Recommended sequence (each step needs your approval)
1. Supabase backup/snapshot.
2. Apply the proposed SQL (phase05c1_final/PHASE_05C1_PROPOSED.sql) once.
3. Verify read-only that both tables exist with expected columns/constraints.
4. Phase 05C.2: back up /opt/getxo-sailing/.env (root only), add DATABASE_URL, let the cron run once, verify rows via SELECT.
5. Later, separately authorized: connectionTimeoutMillis, flock, strict TLS, retention for weather_history (about 288 rows/day), cleanup of anon/authenticated TRUNCATE grants on weather_logs, redundant index on processed_weather_alerts.

Open decisions: (a) api_cache column types are inferred (key text PK, data jsonb, updated_at timestamptz); confirm. (b) whether api_cache should have any public read policy (proposal: none, app uses service role).
"""
R["PHASE_05C1_PROPOSED_SQL"] = "# PHASE 05C.1 - PROPOSED SQL (NOT EXECUTED)\n" + HDR + "\nNothing below has been run. File: phase05_reports/phase05c1_final/PHASE_05C1_PROPOSED.sql\n\n```sql\n" + SQL + "```\n\nRisks: shared prod/DEVELOP database; CREATE POLICY fails if a policy of the same name already exists (none exists today since the table is absent); inferred api_cache structure. Rollback: DROP both tables only if empty of valuable data.\n"
R["PHASE_05C1_GATE_RESULT"] = "# PHASE 05C.1 - GATE RESULT\n" + HDR + """
## Decision: PASS for the inspection; existing tables cannot be reused (FAIL as substitutes). Overall gate: CONDITIONAL PASS, pending your approval of the proposed SQL.

| Check | Verdict |
|---|---|
| Read-only inspection of both tables complete | PASS |
| weather_logs can serve as weather_history | FAIL |
| processed_weather_alerts can serve any needed table | FAIL |
| Proposed SQL prepared, not executed | PASS |
| App/prod/DEVELOP impact analyzed | PASS (static) |
| Security observation: anon/authenticated TRUNCATE grants on weather_logs | WARNING |
| Changes made to DB/VPS/files/services | NONE |

Protected services (n8n, Evolution API, Qdrant, Traefik, production, DEVELOP, staging), .env, sync script and cron: untouched.
Stopped. Waiting for explicit approval before executing any modifying SQL.
"""

(OUT / "PHASE_05C1_PROPOSED.sql").write_text(SQL, encoding="utf-8")
for k, v in R.items():
    (OUT / f"{k}.md").write_text(v, encoding="utf-8")
    write_pdf(v, OUT / f"{k}.pdf")
sums = [f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}" for p in sorted(OUT.glob("PHASE_05C1_*"))]
(OUT / "SHA256SUMS.txt").write_text("\n".join(sums) + "\n")
print(len(sums), "files")

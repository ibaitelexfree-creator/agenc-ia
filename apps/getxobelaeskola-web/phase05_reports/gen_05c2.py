import hashlib
from pathlib import Path

OUT = Path("phase05_reports/phase05c2_final"); OUT.mkdir(parents=True, exist_ok=True)
HDR = ("Timestamp: 2026-12-20 22:00 +07\nMode: documentation/code review only. NO SQL executed, NO database connection made in this phase.\n"
       "Evidence base: Phase 05B/05C.1 live results, repo migration 20260218203000, src/app/api/weather/route.ts, src/app/api/tools/wind/route.ts, sync-environmental-data.js.\n")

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

SQL = r"""-- ===========================================================================
-- PHASE 05C.2 FINAL SQL - NOT EXECUTED - REQUIRES EXPLICIT USER APPROVAL
-- Target: Supabase project xbledhifomblirxurtyv, database postgres (PostgreSQL 17.6)
-- Creates: public.api_cache, public.weather_history. Additive only; touches no other object.
-- Idempotent: safe to run more than once (CREATE IF NOT EXISTS, idempotent GRANT/REVOKE, no policies).
-- Atomic: any failed guard or verification raises an exception and rolls the whole transaction back.
-- Run as role postgres through the session pooler, in ONE transaction.
-- ===========================================================================
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- 0) Pre-flight guards ------------------------------------------------------
DO $$
DECLARE r text;
BEGIN
  IF current_database() <> 'postgres' THEN
    RAISE EXCEPTION 'Wrong database: %', current_database();
  END IF;
  FOREACH r IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      RAISE EXCEPTION 'Expected Supabase role % is missing; not a standard Supabase database', r;
    END IF;
  END LOOP;
  -- If a table already exists (re-run or manual creation) it must have the structure the cron/app need.
  IF to_regclass('public.api_cache') IS NOT NULL THEN
    IF NOT EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = 'public.api_cache'::regclass AND (i.indisprimary OR i.indisunique)) THEN
      RAISE EXCEPTION 'public.api_cache exists without a PRIMARY KEY/UNIQUE index: ON CONFLICT (key) would fail';
    END IF;
    IF (SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='api_cache' AND column_name IN ('key','data','updated_at')) <> 3 THEN
      RAISE EXCEPTION 'public.api_cache exists with unexpected columns';
    END IF;
  END IF;
  IF to_regclass('public.weather_history') IS NOT NULL THEN
    IF (SELECT count(*) FROM information_schema.columns WHERE table_schema='public' AND table_name='weather_history'
        AND column_name IN ('station','wind_speed','wind_gust','wind_direction','temperature','timestamp')) <> 6 THEN
      RAISE EXCEPTION 'public.weather_history exists with unexpected columns';
    END IF;
  END IF;
END $$;

-- 1) api_cache (structure inferred from sync script: key/data/updated_at; ON CONFLICT (key)) ----
CREATE TABLE IF NOT EXISTS public.api_cache (
  key        text        PRIMARY KEY,
  data       jsonb       NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.api_cache IS 'Environmental API cache written by /opt/getxo-sailing cron (role postgres), read by Next.js via service_role.';

-- 2) weather_history (columns/types/defaults identical to repo migration 20260218203000) ----
CREATE TABLE IF NOT EXISTS public.weather_history (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  "timestamp"    timestamptz NOT NULL DEFAULT now(),
  station        text,
  wind_speed     double precision,
  wind_gust      double precision,
  wind_direction double precision,
  temperature    double precision,
  pressure       double precision,
  tide_height    double precision,
  visibility     double precision,
  condition      text,
  created_at     timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_weather_history_timestamp ON public.weather_history ("timestamp" DESC);
COMMENT ON TABLE public.weather_history IS 'Environmental history written by cron (INSERT every 5 min), read by Next.js via service_role.';

-- 3) RLS: enabled, NO policies for anon/authenticated => default deny. service_role and postgres have BYPASSRLS.
ALTER TABLE public.api_cache       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_history ENABLE ROW LEVEL SECURITY;
-- Deliberate deviation from the repo migration: its "Public weather history access" SELECT policy is NOT created
-- (only reader found is the server-side admin client). See PHASE_05C2_PERMISSIONS_REPORT.

-- 4) Privileges: Supabase default privileges auto-grant ALL on new public tables to anon/authenticated/service_role.
--    Remove everything from PUBLIC/anon/authenticated, then grant explicitly to postgres and service_role.
REVOKE ALL ON TABLE public.api_cache       FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.weather_history FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.api_cache       TO postgres, service_role;
GRANT ALL ON TABLE public.weather_history TO postgres, service_role;

-- 5) Self-verification: any failure raises and rolls back everything ----------------------------
DO $$
DECLARE t text; r text; p text;
BEGIN
  FOREACH t IN ARRAY ARRAY['api_cache','weather_history'] LOOP
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = ('public.'||t)::regclass) THEN
      RAISE EXCEPTION 'RLS not enabled on %', t;
    END IF;
    FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] LOOP
        IF has_table_privilege(r, 'public.'||t, p) THEN
          RAISE EXCEPTION '% still has % on %', r, p, t;
        END IF;
      END LOOP;
    END LOOP;
    FOREACH r IN ARRAY ARRAY['postgres','service_role'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
        IF NOT has_table_privilege(r, 'public.'||t, p) THEN
          RAISE EXCEPTION '% lacks % on %', r, p, t;
        END IF;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;

COMMIT;

-- ROLLBACK (manual, only after exporting any rows the cron already wrote):
--   BEGIN; DROP TABLE IF EXISTS public.weather_history; DROP TABLE IF EXISTS public.api_cache; COMMIT;
"""

R = {}
R["PHASE_05C2_PERMISSIONS_REPORT"] = "# PHASE 05C.2 - PERMISSIONS REPORT\n" + HDR + """
## Executive summary
The final SQL grants ALL to postgres and service_role, nothing to PUBLIC/anon/authenticated, enables RLS with no policies, and verifies the result inside the same transaction.

## Findings
1. Supabase default privileges (VERIFIED only indirectly): the live weather_logs table shows anon, authenticated, service_role and postgres all holding ALL privileges, which is the signature of Supabase's ALTER DEFAULT PRIVILEGES in schema public. New tables will therefore be created with ALL for anon/authenticated unless revoked. The pg_default_acl catalog was NOT queried (no connection in this phase); a read-only pre-flight query is listed in the execution plan.
2. TRUNCATE/REFERENCES/TRIGGER are not governed by RLS, so enabling RLS alone is not enough. The SQL REVOKEs ALL from PUBLIC, anon and authenticated and the verification block checks SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES and TRIGGER for both roles (has_table_privilege includes PUBLIC grants).
3. postgres: table owner (creator) and BYPASSRLS=true (verified in Phase 05B). service_role: BYPASSRLS in Supabase; explicit GRANT ALL added. The verification block asserts SELECT/INSERT/UPDATE/DELETE for both. postgres is also named in GRANT for clarity (no-op for the owner).
4. Sequences: none (uuid default via gen_random_uuid(), core in PostgreSQL 13+). No sequence grants needed.
5. Default privileges are NOT altered: that is a project-wide change and out of scope.

## Public read on weather_history: decision
- The repo migration creates a public SELECT policy ("Public weather history access", USING true).
- The only reader found in src is src/app/api/weather/route.ts using createAdminClient (service role), which bypasses RLS. No browser-side supabase query to weather_history exists in src.
- Recommendation: service_role-only read (least privilege), so no public policy and no SELECT grant to anon/authenticated. Weather data is not sensitive, so the original public policy is acceptable if you prefer it; it would need an extra policy plus GRANT SELECT to anon, authenticated. Your decision required (default in the SQL: service_role only).
- Consequence: the live table will intentionally differ from the original migration (no public policy). Document in migration history (see plan).

## Existing-table observation (not changed)
weather_logs gives anon/authenticated ALL incl. TRUNCATE (RLS blocks DML but not TRUNCATE). Not part of this SQL; separate hardening proposal.

## Results
Privilege design: PASS. Live default-ACL confirmation: NOT VERIFIED (pre-flight query planned).
"""
R["PHASE_05C2_COMPATIBILITY_REPORT"] = "# PHASE 05C.2 - COMPATIBILITY WITH CRON AND APPLICATION\n" + HDR + """
## weather_history vs original migration 20260218203000
Identical: id uuid PK default gen_random_uuid(); timestamp timestamptz NOT NULL default now(); station text; wind_speed, wind_gust, wind_direction, temperature, pressure, tide_height, visibility double precision; condition text; created_at timestamptz default now(); index idx_weather_history_timestamp (timestamp DESC).
Differences (intentional): (a) the public SELECT policy is omitted; (b) privileges revoked from anon/authenticated; (c) "timestamp" quoted (cosmetic); (d) IF NOT EXISTS and guards added. FLOAT = double precision, so types are the same.

## Cron operations (sync-environmental-data.js)
| Operation | Needs | Result |
|---|---|---|
| INSERT INTO api_cache (key,data,updated_at) ... ON CONFLICT (key) DO UPDATE SET data=$2, updated_at=NOW() | PK/unique on key; data accepts JS object/array | PASS: key is PK. pg serializes objects and arrays to JSON; jsonb accepts both. Note: a JS array passed to pg is sent as a PostgreSQL ARRAY literal, not JSON, for the euskalmet_alerts value (array of objects). RISK, see below. |
| SELECT updated_at FROM api_cache WHERE key='aemet_coastal_forecast' AND updated_at > NOW() - INTERVAL '1 hour' | key, updated_at | PASS (only runs if AEMET_API_KEY is set; currently absent from .env) |
| INSERT INTO weather_history (station, wind_speed, wind_gust, wind_direction, temperature, timestamp) VALUES (...) | those 6 columns | PASS |
| Role | postgres (BYPASSRLS, owner) | PASS |

### Risk found: array parameter to jsonb
node-postgres converts JavaScript arrays into PostgreSQL array literals ('{...}'), not JSON. The script passes the Euskalmet alerts array (and an empty array [] when no alerts) as parameter $2 for a jsonb column. A jsonb column given '{}' (empty PG array literal) is parsed as invalid JSON for jsonb input ("{}" is valid JSON object, empty) but a non-empty array of objects serializes to a form like '{"{\\"level\\":...}"}' which is not valid jsonb. Objects (weather_current, sea_state, aemet) are fine (pg JSON-stringifies plain objects). Conclusion: with data typed jsonb the euskalmet_alerts upsert is likely to fail when alerts are non-empty, and for an empty array it would store {} instead of []. Not testable here without writing. Mitigations (choose one, needs your decision): (1) type data as json/jsonb and change the script to JSON.stringify the array (script change, separate authorization); (2) leave the script untouched and make data a column that accepts the pg array form, e.g. type jsonb is NOT suitable; there is no safe untouched-script option. The other three keys work with jsonb. The web route treats missing alerts as [] and checks Array.isArray, so even when the alerts key fails to write, the app degrades gracefully. Severity: MEDIUM, functional, no data risk.
This is documented as an unresolved item; the original (unknown) api_cache definition might have used json with the same issue, so it is not provable which type the original used.

## Application
| Consumer | Query | Result |
|---|---|---|
| /api/weather | admin client select key,data from api_cache where key in (weather_current, euskalmet_alerts, sea_state) | PASS (service_role) |
| /api/weather?history=true | select * from weather_history order by timestamp desc limit 48; uses wind_speed, wind_gust, wind_direction, temperature, tide_height, timestamp | PASS |
| /api/tools/wind | writes to public.weather_logs (IoT sensor), NOT to the new tables | NOT AFFECTED |
Only two source files touch api_cache/weather_history (route.ts lines 24 and 65). Writers: cron only.

## Results
Cron INSERT/UPSERT on weather_history and 3 of 4 api_cache keys: PASS. euskalmet_alerts array write: WARNING (probable failure with jsonb; needs decision). App compatibility: PASS.
"""
R["PHASE_05C2_EXECUTION_ROLLBACK_PLAN"] = "# PHASE 05C.2 - EXECUTION AND ROLLBACK PLAN\n" + HDR + """
## Important finding about environments
The repo guard (src/lib/supabase/env-validation.mjs) declares xbledhifomblirxurtyv a FORBIDDEN production ref for DEVELOP builds, yet in Phase 05A.2 the running getxo-web-develop container had NEXT_PUBLIC_SUPABASE_URL with exactly this ref. So DEVELOP appears to be using the PRODUCTION Supabase project (container image may predate the guard, or the guard is bypassed). Either way this SQL changes the production database, which is the intended target; DEVELOP is affected identically. Report this to the project owner.

## Preconditions (all must be true)
1. You approve the final SQL (PHASE_05C2_FINAL.sql) and the two open decisions: (a) weather_history read policy: service_role only (default) or public read; (b) euskalmet_alerts array/jsonb risk handling.
2. Supabase backup/PITR confirmed in the dashboard by you.
3. Read-only pre-flight (single run, same hidden-password method): tables still absent; pg_default_acl for schema public; roles anon/authenticated/service_role exist; no long locks.

## Execution (after approval, never automatic)
1. Stage a script on the VPS that reads the approved SQL file and runs it as ONE transaction (it already contains BEGIN/COMMIT and self-verification). Password via hidden prompt, memory only.
2. You run it once in the interactive Hostinger terminal. Expected duration under 5 seconds (lock_timeout 5s, statement_timeout 30s).
3. Read-only post-check: columns, PK, index, RLS flags, effective privileges, zero rows.
4. Only then, Phase 05C.3 (separate authorization): backup .env as root, add DATABASE_URL, observe one cron cycle, verify rows with SELECT.

## Idempotence
Re-running changes nothing: IF NOT EXISTS, REVOKE/GRANT idempotent, no policy creation, guards validate pre-existing structure.

## Rollback
- Before any cron write: BEGIN; DROP TABLE IF EXISTS public.weather_history; DROP TABLE IF EXISTS public.api_cache; COMMIT; (both are new and empty; no other object depends on them).
- After the cron has written: first export the rows (read-only SELECT to a root-only file), then drop. Or restore from backup. Not executed.
- Failure during execution: the transaction rolls back automatically; nothing persists.

## Migration history synchronization (documentation only; do NOT run automatically)
State: repo has 20260218203000_weather_history.sql unapplied remotely; remote has migrations not in the repo (20260315153235, 20260315170000, 20260315170001), so history already drifts. 'supabase db push' would reject out-of-order versions and, with --include-all, would re-run 20260218203000 and fail on CREATE POLICY if objects exist.
Recommended after a verified manual execution:
1. Add a new migration file (for example supabase/migrations/20261220120000_api_cache_and_weather_history.sql) containing the approved SQL. Keep the legacy 20260218203000 file untouched for history.
2. Review manually, then record both as applied WITHOUT executing them: supabase migration repair --status applied 20260218203000 and supabase migration repair --status applied 20261220120000 (run by you, with CLI linked to the project, after verifying the live schema matches).
3. Run supabase migration list to confirm local and remote match; do not run db push until the 3 remote-only versions are pulled (supabase db pull) or reconciled.
Alternative: apply via 'supabase db push --include-all' only after editing the legacy file; not recommended because it changes the policy semantics.

## Results
Plan complete. Nothing executed.
"""
R["PHASE_05C2_GATE_RESULT"] = "# PHASE 05C.2 - GATE RESULT\n" + HDR + """
## Decision: CONDITIONAL PASS (SQL ready for your review; not executed).

| Check | Verdict |
|---|---|
| weather_history matches migration 20260218203000 (columns, types, defaults, index) | PASS (policy omitted on purpose) |
| api_cache supports ON CONFLICT (key) | PASS |
| postgres/service_role explicit privileges | PASS (verified inside SQL) |
| anon/authenticated no privileges incl. TRUNCATE | PASS (verified inside SQL) |
| Supabase default privileges confirmed live | NOT VERIFIED (planned pre-flight) |
| Idempotent and atomic | PASS |
| Cron/app compatibility | PASS, with WARNING: euskalmet_alerts array parameter vs jsonb |
| DEVELOP vs production database separation | WARNING: DEVELOP container uses the production ref that repo code forbids |
| SQL executed / Supabase modified / .env, cron, script, services changed | NONE |

## Conditions before execution
1. Your approval of PHASE_05C2_FINAL.sql.
2. Decision on weather_history public read (default: service_role only).
3. Decision on the euskalmet_alerts/jsonb issue (cron script change needs separate authorization; the other 3 keys and history work as-is).
4. Confirmed backup.
Stopped. Waiting for your explicit approval.
"""

(OUT / "PHASE_05C2_FINAL.sql").write_text(SQL, encoding="utf-8")
for k, v in R.items():
    (OUT / f"{k}.md").write_text(v, encoding="utf-8")
    write_pdf(v, OUT / f"{k}.pdf")
sums = [f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}" for p in sorted(OUT.glob("PHASE_05C2_*"))]
(OUT / "SHA256SUMS.txt").write_text("\n".join(sums) + "\n")
print(len(sums), "files")

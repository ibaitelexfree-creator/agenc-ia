# PHASE 05C.1 - PROPOSED SQL (NOT EXECUTED)
Timestamp: 2026-12-20 21:55 +07 (inspection run 2026-12-20T14:48:35Z)
Mode: READ-ONLY (BEGIN READ ONLY, SELECT/catalog only). No secrets.
Evidence: phase05_reports/phase05c1-result.json (13,756 B; first line is an ls header from the SSH copy, JSON body intact)

Nothing below has been run. File: phase05_reports/phase05c1_final/PHASE_05C1_PROPOSED.sql

```sql
-- PROPOSAL ONLY - NOT EXECUTED. Requires explicit user approval.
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
```

Risks: shared prod/DEVELOP database; CREATE POLICY fails if a policy of the same name already exists (none exists today since the table is absent); inferred api_cache structure. Rollback: DROP both tables only if empty of valuable data.

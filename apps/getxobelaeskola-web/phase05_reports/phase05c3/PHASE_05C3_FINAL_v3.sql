-- ===========================================================================
-- PHASE 05C.3 FINAL SQL v3 - NOT EXECUTED - REQUIRES EXPLICIT USER APPROVAL
-- v3 = v2 + PostgreSQL 17 MAINTAIN privilege added to the post-checks (pre-flight showed default ACLs include 'm').
-- v2: service_role limited to SELECT (only privilege the app needs); postgres keeps full rights for the cron.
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
--    Remove everything from PUBLIC/anon/authenticated/service_role, then grant the minimum:
--    postgres (cron, table owner): all operations; service_role (Next.js admin client): SELECT only.
REVOKE ALL ON TABLE public.api_cache       FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.weather_history FROM PUBLIC, anon, authenticated, service_role;
GRANT ALL    ON TABLE public.api_cache       TO postgres;
GRANT ALL    ON TABLE public.weather_history TO postgres;
GRANT SELECT ON TABLE public.api_cache       TO service_role;
GRANT SELECT ON TABLE public.weather_history TO service_role;

-- 5) Self-verification: any failure raises and rolls back everything ----------------------------
DO $$
DECLARE t text; r text; p text;
BEGIN
  FOREACH t IN ARRAY ARRAY['api_cache','weather_history'] LOOP
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = ('public.'||t)::regclass) THEN
      RAISE EXCEPTION 'RLS not enabled on %', t;
    END IF;
    FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
      FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP
        IF has_table_privilege(r, 'public.'||t, p) THEN
          RAISE EXCEPTION '% still has % on %', r, p, t;
        END IF;
      END LOOP;
    END LOOP;
    -- service_role: SELECT only
    IF NOT has_table_privilege('service_role', 'public.'||t, 'SELECT') THEN
      RAISE EXCEPTION 'service_role lacks SELECT on %', t;
    END IF;
    FOREACH p IN ARRAY ARRAY['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP
      IF has_table_privilege('service_role', 'public.'||t, p) THEN
        RAISE EXCEPTION 'service_role has unexpected % on %', p, t;
      END IF;
    END LOOP;
    -- postgres: every operation the cron needs
    FOREACH p IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
      IF NOT has_table_privilege('postgres', 'public.'||t, p) THEN
        RAISE EXCEPTION 'postgres lacks % on %', p, t;
      END IF;
    END LOOP;
  END LOOP;
END $$;

COMMIT;

-- ROLLBACK (manual, only after exporting any rows the cron already wrote):
--   BEGIN; DROP TABLE IF EXISTS public.weather_history; DROP TABLE IF EXISTS public.api_cache; COMMIT;

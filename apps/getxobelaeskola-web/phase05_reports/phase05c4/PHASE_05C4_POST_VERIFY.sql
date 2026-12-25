-- PHASE 05C.4 POST-EXECUTION VERIFICATION (READ-ONLY). Run ONLY after the SQL has been executed.
-- Every statement is SELECT/catalog. Intended to run inside BEGIN READ ONLY; nothing here modifies data.

-- V1 tables exist, owner, RLS flags (expect 2 rows, rls=true, owner=postgres, relkind=r)
SELECT c.relname, c.relkind, pg_get_userbyid(c.relowner) AS owner, c.relrowsecurity AS rls, c.relforcerowsecurity AS force_rls
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN ('api_cache','weather_history') ORDER BY 1;

-- V2 columns, types, nullability, defaults
SELECT table_name, ordinal_position, column_name, data_type, is_nullable, column_default
FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('api_cache','weather_history') ORDER BY 1,2;

-- V3 constraints (expect PK on api_cache(key) and PK on weather_history(id))
SELECT conrelid::regclass::text AS tbl, conname, contype, pg_get_constraintdef(oid) AS def
FROM pg_constraint WHERE conrelid IN ('public.api_cache'::regclass,'public.weather_history'::regclass) ORDER BY 1,2;

-- V4 indexes (expect idx_weather_history_timestamp on "timestamp" DESC plus the 2 PK indexes)
SELECT tablename, indexname, indexdef FROM pg_indexes WHERE schemaname='public' AND tablename IN ('api_cache','weather_history') ORDER BY 1,2;

-- V5 policies (expect ZERO rows)
SELECT schemaname, tablename, policyname, roles, cmd FROM pg_policies WHERE tablename IN ('api_cache','weather_history');

-- V6 effective privileges per role (expect: postgres all four true; service_role sel=true and everything else false; anon/authenticated all false)
SELECT t.tbl, r.rolname,
  has_table_privilege(r.rolname,'public.'||t.tbl,'SELECT')     AS sel,
  has_table_privilege(r.rolname,'public.'||t.tbl,'INSERT')     AS ins,
  has_table_privilege(r.rolname,'public.'||t.tbl,'UPDATE')     AS upd,
  has_table_privilege(r.rolname,'public.'||t.tbl,'DELETE')     AS del,
  has_table_privilege(r.rolname,'public.'||t.tbl,'TRUNCATE')   AS trunc,
  has_table_privilege(r.rolname,'public.'||t.tbl,'REFERENCES') AS refs,
  has_table_privilege(r.rolname,'public.'||t.tbl,'TRIGGER')    AS trig,
  has_table_privilege(r.rolname,'public.'||t.tbl,'MAINTAIN')   AS maint
FROM (VALUES ('api_cache'),('weather_history')) AS t(tbl)
CROSS JOIN (VALUES ('postgres'),('service_role'),('anon'),('authenticated')) AS r(rolname) ORDER BY 1,2;

-- V7 raw ACL (expect {postgres=arwdDxtm/postgres,service_role=r/postgres}; no PUBLIC entry, i.e. no "=..." element)
SELECT c.relname, c.relacl::text AS acl FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname IN ('api_cache','weather_history') ORDER BY 1;

-- V8 tables are empty right after creation (cron not yet connected)
SELECT 'api_cache' AS tbl, count(*)::int AS n FROM public.api_cache UNION ALL SELECT 'weather_history', count(*)::int FROM public.weather_history;

-- V9 existing tables unchanged: structure fingerprint (compare with the Phase 05C.1 evidence: weather_logs 10 cols/PK only/46 rows; processed_weather_alerts 8 cols/PK+UNIQUE(alert_hash)+CHECK/0 rows)
SELECT table_name, count(*)::int AS columns FROM information_schema.columns
WHERE table_schema='public' AND table_name IN ('weather_logs','processed_weather_alerts') GROUP BY 1 ORDER BY 1;
SELECT conrelid::regclass::text AS tbl, conname, contype FROM pg_constraint
WHERE conrelid IN ('public.weather_logs'::regclass,'public.processed_weather_alerts'::regclass) ORDER BY 1,2;
SELECT tablename, policyname, cmd FROM pg_policies WHERE tablename IN ('weather_logs','processed_weather_alerts') ORDER BY 1,2;
SELECT 'weather_logs' AS tbl, count(*)::int AS n FROM public.weather_logs UNION ALL SELECT 'processed_weather_alerts', count(*)::int FROM public.processed_weather_alerts;

-- V10 migration history untouched (expect latest 20260315170001; no new version)
SELECT version, name FROM supabase_migrations.schema_migrations ORDER BY version DESC LIMIT 3;

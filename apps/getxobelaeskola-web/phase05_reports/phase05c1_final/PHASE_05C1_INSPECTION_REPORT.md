# PHASE 05C.1 - INSPECTION REPORT (weather_logs, processed_weather_alerts)
Timestamp: 2026-12-20 21:55 +07 (inspection run 2026-12-20T14:48:35Z)
Mode: READ-ONLY (BEGIN READ ONLY, SELECT/catalog only). No secrets.
Evidence: phase05_reports/phase05c1-result.json (13,756 B; first line is an ls header from the SSH copy, JSON body intact)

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

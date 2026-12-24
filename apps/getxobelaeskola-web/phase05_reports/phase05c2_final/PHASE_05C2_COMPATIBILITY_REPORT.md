# PHASE 05C.2 - COMPATIBILITY WITH CRON AND APPLICATION
Timestamp: 2026-12-20 22:00 +07
Mode: documentation/code review only. NO SQL executed, NO database connection made in this phase.
Evidence base: Phase 05B/05C.1 live results, repo migration 20260218203000, src/app/api/weather/route.ts, src/app/api/tools/wind/route.ts, sync-environmental-data.js.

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
node-postgres converts JavaScript arrays into PostgreSQL array literals ('{...}'), not JSON. The script passes the Euskalmet alerts array (and an empty array [] when no alerts) as parameter $2 for a jsonb column. A jsonb column given '{}' (empty PG array literal) is parsed as invalid JSON for jsonb input ("{}" is valid JSON object, empty) but a non-empty array of objects serializes to a form like '{"{\"level\":...}"}' which is not valid jsonb. Objects (weather_current, sea_state, aemet) are fine (pg JSON-stringifies plain objects). Conclusion: with data typed jsonb the euskalmet_alerts upsert is likely to fail when alerts are non-empty, and for an empty array it would store {} instead of []. Not testable here without writing. Mitigations (choose one, needs your decision): (1) type data as json/jsonb and change the script to JSON.stringify the array (script change, separate authorization); (2) leave the script untouched and make data a column that accepts the pg array form, e.g. type jsonb is NOT suitable; there is no safe untouched-script option. The other three keys work with jsonb. The web route treats missing alerts as [] and checks Array.isArray, so even when the alerts key fails to write, the app degrades gracefully. Severity: MEDIUM, functional, no data risk.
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

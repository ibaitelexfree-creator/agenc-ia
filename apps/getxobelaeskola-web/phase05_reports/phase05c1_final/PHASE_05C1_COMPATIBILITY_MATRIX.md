# PHASE 05C.1 - COMPATIBILITY MATRIX vs sync-environmental-data.js
Timestamp: 2026-12-20 21:55 +07 (inspection run 2026-12-20T14:48:35Z)
Mode: READ-ONLY (BEGIN READ ONLY, SELECT/catalog only). No secrets.
Evidence: phase05_reports/phase05c1-result.json (13,756 B; first line is an ls header from the SSH copy, JSON body intact)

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

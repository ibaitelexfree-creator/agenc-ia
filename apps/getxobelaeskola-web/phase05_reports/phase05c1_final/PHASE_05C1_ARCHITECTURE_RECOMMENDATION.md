# PHASE 05C.1 - ARCHITECTURE RECOMMENDATION
Timestamp: 2026-12-20 21:55 +07 (inspection run 2026-12-20T14:48:35Z)
Mode: READ-ONLY (BEGIN READ ONLY, SELECT/catalog only). No secrets.
Evidence: phase05_reports/phase05c1-result.json (13,756 B; first line is an ls header from the SSH copy, JSON body intact)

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

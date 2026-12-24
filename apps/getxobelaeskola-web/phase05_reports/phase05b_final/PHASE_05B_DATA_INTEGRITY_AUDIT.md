# PHASE 05B - DATA INTEGRITY AUDIT
Timestamp: 2026-12-20 21:50 +07 (audit run 2026-12-20T14:44:36Z)
Mode: READ-ONLY (BEGIN READ ONLY transaction, SELECT only). No secrets included.
Evidence file: phase05_reports/phase05b-oneshot-result.json (copy of /tmp/phase05b-oneshot-result.json, 8981 B, root 600)

## Executive summary
There is no existing environmental data in the target tables (they do not exist), so there is nothing to lose or duplicate today. Design risks remain for after the tables are created.

## Evidence
- Row counts, cache-key presence, duplicate groups: not applicable (no tables).
- Repository migration 20260218203000 defines weather_history with UUID primary key and NO unique constraint on (station, timestamp); an index on timestamp only. The script uses plain INSERT with timestamp NOW(), so every 5-minute run adds a row: duplicates by station+timestamp are not prevented, but exact equality is unlikely because NOW() differs each run. Growth is about 288 rows/day.
- api_cache has no definition anywhere in the repository; the script requires a UNIQUE or PRIMARY KEY on key for ON CONFLICT (key), plus columns key, data (json/jsonb), updated_at. Exact structure must be defined and approved; it must not be guessed.
- Migration state: latest remote migrations 20260315170001, 20260315170000, 20260315153235, 20260217210508, then 20240101000058... Version 20260218203000 is absent from the descending list although versions on both sides of it are present, so that migration was not applied remotely.

## Results
Existing data at risk: PASS (none). Duplicate protection on weather_history: WARNING (none by design). api_cache uniqueness: FAIL (table missing).

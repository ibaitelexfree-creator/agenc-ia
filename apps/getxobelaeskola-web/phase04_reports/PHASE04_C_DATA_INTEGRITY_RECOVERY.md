# PHASE 04 — WORKSTREAM C: DATA INTEGRITY AND RECOVERY OPTIONS

## Findings
- `/opt/getxo-sailing/logs/sync.log` is rotated daily (`tail -n 5000`) and currently shows `ECONNREFUSED ::1:5432 / 127.0.0.1:5432` on every 5-minute run.
- Historical environmental data resides in the remote **Supabase PostgreSQL** database used by Getxo Bela Eskola (`api_cache` and `weather_history` tables).

## Recovery Assessment
| Recovery Option | Safety | Reliability | Complexity | Long-Term Maintainability | Recommendation |
|---|---:|---:|---:|---:|---|
| 1. Add Supabase `DATABASE_URL` to `/opt/getxo-sailing/.env` | 9.5 | 9.5 | 9.5 | 9.5 | **RECOMMENDED** |
| 2. Restore Phase 02 `orchestrator_db` backup | 2.0 | 1.0 | 3.0 | 1.0 | Reject (40-byte empty backup, wrong DB) |
| 3. Deploy new local Postgres container | 6.0 | 7.0 | 4.0 | 5.0 | Reject (splits data from Supabase prod app) |
| 4. Reuse n8n/Evolution Postgres | 1.0 | 2.0 | 3.0 | 1.0 | Reject (violates isolation & protection rules) |

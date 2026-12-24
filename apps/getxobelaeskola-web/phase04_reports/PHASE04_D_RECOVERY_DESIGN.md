# PHASE 04 — WORKSTREAM D: SAFE RECOVERY DESIGN

## Recommended Solution: Option 1 — Configure `DATABASE_URL` in `/opt/getxo-sailing/.env`
- **What must change:** Add `DATABASE_URL="<supabase_postgres_connection_string>"` to `/opt/getxo-sailing/.env` (and `AEMET_API_KEY` if desired).
- **Affected files:** `/opt/getxo-sailing/.env` only.
- **Restarts required:** **None** (the cron invokes `node` fresh every 5 minutes).
- **Estimated execution time:** < 2 minutes.
- **Data-loss risk:** **Zero** (uses `ON CONFLICT (key) DO UPDATE` on `api_cache` and `INSERT` on `weather_history`).
- **Rollback plan:** Remove the added `DATABASE_URL` line from `/opt/getxo-sailing/.env`.

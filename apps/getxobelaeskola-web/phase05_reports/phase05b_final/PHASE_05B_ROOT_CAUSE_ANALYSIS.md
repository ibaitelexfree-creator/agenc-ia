# PHASE 05B - ROOT CAUSE ANALYSIS
Timestamp: 2026-12-20 21:50 +07 (audit run 2026-12-20T14:44:36Z)
Mode: READ-ONLY (BEGIN READ ONLY transaction, SELECT only). No secrets included.
Evidence file: phase05_reports/phase05b-oneshot-result.json (copy of /tmp/phase05b-oneshot-result.json, 8981 B, root 600)

## Chain of causes (evidence-based)
1. Original failure ECONNREFUSED 127.0.0.1:5432: DATABASE_URL missing in /opt/getxo-sailing/.env, so pg defaulted to localhost (Phase 04).
2. Intended DB is Supabase Cloud project xbledhifomblirxurtyv: authentication verified in this run.
3. Even with a correct DATABASE_URL the script would fail: relation "public.api_cache" does not exist (matches the earlier 42P01 report), and weather_history does not exist either.
4. Why weather_history is missing: migration 20260218203000_weather_history.sql was never applied to the remote project (absent from schema_migrations; repo has it). Classification: MIGRATION NOT APPLIED.
5. Why api_cache is missing: no repository migration creates it and no remote object exists. Classification: NEVER DEFINED in the repo / created only in some other (possibly older or different) environment. Origin unverified.
6. Not the cause: wrong schema (searched all schemas), renamed tables (none by name; weather_logs exists but is unverified as equivalent), wrong database (identity confirmed), Jules cleanup (no dependency).

## Earlier 28P01
Same script parameters as the successful run; most probable cause is a different password entered at that prompt. Unproven.

## Results
Root cause of ECONNREFUSED: PASS (proven). Root cause of missing tables: PASS for weather_history (migration not applied); WARNING for api_cache (origin unknown).

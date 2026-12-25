# PHASE 05C.2 - EXECUTION AND ROLLBACK PLAN
Timestamp: 2026-12-20 22:00 +07
Mode: documentation/code review only. NO SQL executed, NO database connection made in this phase.
Evidence base: Phase 05B/05C.1 live results, repo migration 20260218203000, src/app/api/weather/route.ts, src/app/api/tools/wind/route.ts, sync-environmental-data.js.

## Important finding about environments
The repo guard (src/lib/supabase/env-validation.mjs) declares xbledhifomblirxurtyv a FORBIDDEN production ref for DEVELOP builds, yet in Phase 05A.2 the running getxo-web-develop container had NEXT_PUBLIC_SUPABASE_URL with exactly this ref. So DEVELOP appears to be using the PRODUCTION Supabase project (container image may predate the guard, or the guard is bypassed). Either way this SQL changes the production database, which is the intended target; DEVELOP is affected identically. Report this to the project owner.

## Preconditions (all must be true)
1. You approve the final SQL (PHASE_05C2_FINAL.sql) and the two open decisions: (a) weather_history read policy: service_role only (default) or public read; (b) euskalmet_alerts array/jsonb risk handling.
2. Supabase backup/PITR confirmed in the dashboard by you.
3. Read-only pre-flight (single run, same hidden-password method): tables still absent; pg_default_acl for schema public; roles anon/authenticated/service_role exist; no long locks.

## Execution (after approval, never automatic)
1. Stage a script on the VPS that reads the approved SQL file and runs it as ONE transaction (it already contains BEGIN/COMMIT and self-verification). Password via hidden prompt, memory only.
2. You run it once in the interactive Hostinger terminal. Expected duration under 5 seconds (lock_timeout 5s, statement_timeout 30s).
3. Read-only post-check: columns, PK, index, RLS flags, effective privileges, zero rows.
4. Only then, Phase 05C.3 (separate authorization): backup .env as root, add DATABASE_URL, observe one cron cycle, verify rows with SELECT.

## Idempotence
Re-running changes nothing: IF NOT EXISTS, REVOKE/GRANT idempotent, no policy creation, guards validate pre-existing structure.

## Rollback
- Before any cron write: BEGIN; DROP TABLE IF EXISTS public.weather_history; DROP TABLE IF EXISTS public.api_cache; COMMIT; (both are new and empty; no other object depends on them).
- After the cron has written: first export the rows (read-only SELECT to a root-only file), then drop. Or restore from backup. Not executed.
- Failure during execution: the transaction rolls back automatically; nothing persists.

## Migration history synchronization (documentation only; do NOT run automatically)
State: repo has 20260218203000_weather_history.sql unapplied remotely; remote has migrations not in the repo (20260315153235, 20260315170000, 20260315170001), so history already drifts. 'supabase db push' would reject out-of-order versions and, with --include-all, would re-run 20260218203000 and fail on CREATE POLICY if objects exist.
Recommended after a verified manual execution:
1. Add a new migration file (for example supabase/migrations/20261220120000_api_cache_and_weather_history.sql) containing the approved SQL. Keep the legacy 20260218203000 file untouched for history.
2. Review manually, then record both as applied WITHOUT executing them: supabase migration repair --status applied 20260218203000 and supabase migration repair --status applied 20261220120000 (run by you, with CLI linked to the project, after verifying the live schema matches).
3. Run supabase migration list to confirm local and remote match; do not run db push until the 3 remote-only versions are pulled (supabase db pull) or reconciled.
Alternative: apply via 'supabase db push --include-all' only after editing the legacy file; not recommended because it changes the policy semantics.

## Results
Plan complete. Nothing executed.

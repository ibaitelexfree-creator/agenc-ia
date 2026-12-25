# PHASE 10F-22: LOCAL VALIDATION DESIGN

**Scope:** Disposable local test environment design, completely isolated from Production, shared Supabase (`xbledhifomblirxurtyv`), DEVELOP VPS, and Production VPS.  
**Status:** **DESIGN ONLY — DO NOT START DOCKER OR CREATE DATABASES IN THIS PHASE.**

## 1. Isolated Local Environment
- **Local Project Identity:** `getxobelaeskola` (from `supabase/config.toml`)
- **Dedicated Local Ports:** API `54321`, DB `54332`, Shadow DB `54320` (no remote link; do not run `supabase link`).
- **Validation Steps (Post-Authorization):**
  1. `supabase start` (clean local Docker stack).
  2. Apply `supabase/baselines/develop_baseline.sql` to local `postgres` DB (`psql` on `localhost:54332`).
  3. Run `supabase migration repair` for historical versions on `--local`.
  4. Dump normalized `public` schema (`pg_dump --schema-only --no-owner --no-privileges -n public`) and diff against `C:\Users\User\phase10f21_reports\canonical_schema.sql`.
  5. Verify RLS status, 75 policies, and 15 functions.
  6. Run application integration tests against `localhost:54321` / `54332`.
  7. Cleanup: `supabase stop --no-backup` to destroy the disposable local database.

## 2. Workstream Status
| Workstream | Completion | Provisional Remaining Hours |
| --- | --- | --- |
| Phase F: Local Validation Design | 100% | 2.0–3.0h (Future execution) |

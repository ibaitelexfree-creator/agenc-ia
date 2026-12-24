# 02 — PHASE 33M-18 COMPLETE SCHEMA MIGRATION SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
BEGIN;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid;

CREATE INDEX IF NOT EXISTS idx_profiles_leaderboard_visibility_xp
  ON public.profiles (leaderboard_visibility, total_xp DESC, id ASC)
  WHERE leaderboard_visibility IN ('public', 'anonymous');

COMMIT;
```
- **Backfill:** Batched (500–1000 rows/tx) outside DDL transaction to bound `ROW EXCLUSIVE` lock duration.
- **Validation:** `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles';`

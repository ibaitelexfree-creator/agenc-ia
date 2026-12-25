# 02 — PHASE 33M-17 SCHEMA AND MIGRATION CLOSURE

**Phase:** 33M-17 (STRICT READ-ONLY)
- **Catalog (`CATALOG VERIFIED`):** `public.profiles` in `getxo_sec_test` is missing `leaderboard_visibility`, `modules_completed`, `current_streak`, and `tenant_id`.
- **Proposed Migration (`SQL PROPOSED` — NOT EXECUTED):**
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid;
```
- **Backfill:** Batched (500–1000 rows/tx) to bound `ROW EXCLUSIVE` lock duration on `public.profiles`.

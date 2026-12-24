# 02 — PHASE 33M-16 SCHEMA AND MIGRATION AUDIT

**Phase:** 33M-16 (STRICT READ-ONLY)

- **Catalog Evidence (`CATALOG VERIFIED`):** `public.profiles` in `getxo_sec_test` has `id`, `rol`, `xp`, `total_xp` and is missing `leaderboard_visibility`, `modules_completed`, `current_streak`, and `tenant_id`.
- **Proposed Migration (`SQL PROPOSED` — NOT EXECUTED):**
```sql
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid;
```
- **Idempotency (`STATIC ANALYSIS`):** Safe when columns are absent; pre-flight catalog check required if columns exist with different types/constraints.

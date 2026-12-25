# 01 — SCHEMA AND MIGRATION EVIDENCE

**Phase:** 33M-15 (Evidence-Based SQL Design Closure — STRICT READ-ONLY)

- **Catalog (`CATALOG VERIFIED`):** `public.profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id`.
- **Proposed Migration (`PROPOSED — NOT EXECUTED`):**
  ```sql
  ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
      CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
    ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS tenant_id uuid;
  ```
- **Idempotency:** `ADD COLUMN IF NOT EXISTS` is safe when columns do not exist; if a column already exists with a different type or missing constraint, a pre-flight catalog check is required.

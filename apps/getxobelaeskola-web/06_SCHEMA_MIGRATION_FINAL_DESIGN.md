# 06 — SCHEMA MIGRATION FINAL DESIGN

**Phase:** 33M-13 (SQL Evidence Verification & Design Closure — STRICT READ-ONLY)

- **Catalog (`CATALOG VERIFIED`):** `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` are missing from `public.profiles` in `getxo_sec_test`.
- **Dependency Order:** 1. Schema (`ADD COLUMN IF NOT EXISTS`) -> 2. Counter Trigger (`recalculate_modules_completed`) -> 3. Leaderboard RPC (`get_leaderboard`) -> 4. RLS & Privileges -> 5. Application Integration.
- **Backfill:** Batched (500–1000 rows/tx) to bound `ROW EXCLUSIVE` lock duration on `public.profiles`.

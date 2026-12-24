# 05 — SCHEMA MIGRATION COMPLETE DESIGN

**Phase:** 33M-12 (Critical SQL Closure — STRICT READ-ONLY)

- **Catalog (`CATALOG VERIFIED`):** `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` are missing from `public.profiles` in `getxo_sec_test`.
- **Migration Plan (`PROPOSED`):** Transactional DDL (`ADD COLUMN IF NOT EXISTS`) + `recalculate_modules_completed()` + 3 event triggers + `get_leaderboard(int)` + batched backfill (500–1000 rows/tx).
- **Final Decision:** **REQUIRES MODIFICATION** (Apply reconciled 4-column migration; runtime `NOT VERIFIED`).

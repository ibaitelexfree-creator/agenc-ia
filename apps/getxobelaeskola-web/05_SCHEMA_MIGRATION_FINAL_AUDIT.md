# 05 — SCHEMA MIGRATION FINAL AUDIT

**Phase:** 33M-11 (Final Technical Defect Closure & Evidence Verification — STRICT READ-ONLY)

- **Catalog (`CATALOG VERIFIED`):** `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` are missing from `public.profiles` in `getxo_sec_test`.
- **Migration Plan (`PROPOSED`):** Transactional DDL (`ADD COLUMN IF NOT EXISTS`) + `update_modules_completed()` + `get_leaderboard(int)` + batched backfill (500–1000 rows/tx).
- **Final Decision:** **REQUIRES MODIFICATION** (Apply reconciled 4-column migration; runtime `NOT VERIFIED`).

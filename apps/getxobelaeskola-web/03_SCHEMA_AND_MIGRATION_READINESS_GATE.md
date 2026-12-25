# 03 — SCHEMA AND MIGRATION READINESS GATE

**Phase:** 33M-10 (Implementation Readiness Gate — STRICT READ-ONLY)

- **Catalog (`CATALOG VERIFIED`):** `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` are missing from `public.profiles` in `getxo_sec_test`.
- **Migration Sequence (`PROPOSED`):**
  1. Transactional DDL: Add `leaderboard_visibility`, `modules_completed`, `current_streak`, `tenant_id` (`IF NOT EXISTS`).
  2. Install `update_modules_completed()` + `trigger_update_modules_completed`.
  3. Install `get_leaderboard(int)` RPC.
  4. Batched backfill (500–1000 rows/tx) for `modules_completed`.
- **Readiness Decision:** **REQUIRES MODIFICATION** (Apply reconciled 4-column migration; runtime `NOT VERIFIED`).

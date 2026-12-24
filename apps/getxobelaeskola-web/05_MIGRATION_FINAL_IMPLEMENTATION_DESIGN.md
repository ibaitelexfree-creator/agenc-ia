# 05 — MIGRATION FINAL IMPLEMENTATION DESIGN

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness)

---

## 7.1 Schema Drift (CATALOG VERIFIED)
- `public.profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id`.
- `public.update_modules_completed()` and `trigger_update_modules_completed` are not installed.

## 7.2 & 7.3 Migration Architecture & Backfill Strategy
1. **Transactional DDL:** Add `leaderboard_visibility`, `modules_completed`, `current_streak` (if missing), install `update_modules_completed()`, and attach `trigger_update_modules_completed`.
2. **Batched Backfill (Operational Step):** Update `modules_completed` in batches of 500–1000 rows per transaction to avoid long-held `ROW EXCLUSIVE` locks on `public.profiles`.
3. **Idempotency:** Use `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, and `DROP TRIGGER IF EXISTS ...; CREATE TRIGGER ...`.

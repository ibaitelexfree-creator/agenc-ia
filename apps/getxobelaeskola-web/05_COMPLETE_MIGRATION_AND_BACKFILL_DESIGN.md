# 05 — COMPLETE MIGRATION AND BACKFILL DESIGN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 8.1 Schema Drift (CATALOG VERIFIED)
- `public.profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id`.
- `public.update_modules_completed()` and `trigger_update_modules_completed` are not installed.

## 8.2 Complete Migration Proposal (PROPOSED ONLY — NOT EXECUTED)
1. **Transactional DDL:**
   - `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private' CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'));`
   - `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0;`
   - Install `update_modules_completed()` (with `FOR UPDATE` + `SET search_path = public, pg_temp`) and `trigger_update_modules_completed`.
2. **Batched Backfill (Operational Step):**
   - Update `modules_completed` in batches of 500–1000 rows per transaction to bound `ROW EXCLUSIVE` lock duration on `public.profiles` and avoid blocking concurrent auth/profile updates.
3. **Idempotency:** `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP TRIGGER IF EXISTS ...; CREATE TRIGGER ...`, plus post-migration catalog assertions.

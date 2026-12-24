# 03 — FINAL SCHEMA AND MIGRATION AUDIT

**Phase:** 33M-9 (Final SQL Security Audit & Runtime Readiness Verification — STRICT READ-ONLY)

## 1. Four-Column Catalog & Dependency Matrix (`CATALOG VERIFIED`)
- `modules_completed`: Missing in `getxo_sec_test` -> `integer NOT NULL DEFAULT 0`.
- `leaderboard_visibility`: Missing in `getxo_sec_test` -> `text NOT NULL DEFAULT 'private' CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'))`.
- `current_streak`: Missing in `getxo_sec_test` -> `integer NOT NULL DEFAULT 0`.
- `tenant_id`: Missing in `getxo_sec_test` -> `uuid` (required by Option C-v2 `OLD.tenant_id` / `NEW.tenant_id`).

## 2. Migration & Backfill Audit
- Transactional DDL (`ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP/CREATE TRIGGER`) followed by batched backfill (500–1000 rows/tx).
- **Final Decision:** **REQUIRES MODIFICATION** (Apply reconciled 4-column migration; runtime `NOT VERIFIED`).

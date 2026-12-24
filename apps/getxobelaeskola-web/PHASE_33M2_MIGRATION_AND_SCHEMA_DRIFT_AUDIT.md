# PHASE 33M-2 — MIGRATION AND SCHEMA DRIFT AUDIT

**Date:** 2026-12-22

- `20260222_leaderboard_system.sql` is idempotent for `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, and `DROP TRIGGER IF EXISTS`.
- **Decision:** **REQUIRES MODIFICATION** (fix `update_modules_completed()` `search_path` and `alumno_id`/`tipo_entidad` transition logic before execution).

# PHASE 33M-2 — DATA-PRESERVING ROLLBACK AUDIT

**Date:** 2026-12-22

- **Plan A (Before user data):** `DROP TRIGGER`, `DROP FUNCTION`, `ALTER TABLE ... DROP COLUMN` is safe.
- **Plan B (After user data):** Create backup table `profiles_leaderboard_backup` preserving `(id, leaderboard_visibility, modules_completed)` before any `DROP COLUMN`.
- **Decision:** **REQUIRES MODIFICATION** (Plan B backup required if user data exists).

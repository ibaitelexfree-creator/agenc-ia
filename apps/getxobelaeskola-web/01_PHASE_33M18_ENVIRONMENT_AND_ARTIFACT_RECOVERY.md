# 01 — PHASE 33M-18 ENVIRONMENT AND ARTIFACT RECOVERY

**Phase:** 33M-18 (Complete SQL Artifact Recovery & Technical Design Verification — STRICT READ-ONLY)
- **Environment:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` | `getxo-sec-test` (`Up 43 hours`) | `getxo_sec_test` (PostgreSQL `15.20`).
- **Artifact Classification:**
  1. `prevent_profile_privilege_escalation()`: **INSTALLED AND CATALOG VERIFIED** (with active `current_user = 'postgres'` bypass).
  2. `recalculate_modules_completed(uuid[])`, INSERT/DELETE/UPDATE trigger functions & triggers: **PROPOSED ONLY** (not installed).
  3. `get_leaderboard(integer)`: **PROPOSED ONLY** (`20260222_leaderboard.sql` has older version in source migration; not installed in `getxo_sec_test`).
  4. RLS policies & `progreso_alumno` constraints: **INSTALLED AND CATALOG VERIFIED**.
  5. Backup/recovery SQL (`profiles_leaderboard_backup_33m8`): **PROPOSED ONLY** (not installed).

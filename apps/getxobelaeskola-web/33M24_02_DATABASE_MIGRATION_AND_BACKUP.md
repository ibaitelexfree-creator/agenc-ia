# 33M24_02_DATABASE_MIGRATION_AND_BACKUP

**Canonical Execution ID:** `33M-24`  
**Status:** BLOCKED (Docker daemon / `getxo-sec-test` container unavailable)

## 1. Stage 1 — Prerequisite Schema Migration
- **Status:** BLOCKED
- **Reason:** `docker exec getxo-sec-test ...` failed with exit code `1` (`open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`).
- **Impact:** Could not inspect live `public.profiles`, `public.tenants`, `public.progreso_alumno`, or apply prerequisite migrations transactionally in `getxo_sec_test`.

## 2. Stage 2 — Backup (`public.profiles_leaderboard_backup_33m8`)
- **Status:** BLOCKED
- **Reason:** `getxo_sec_test` database is unreachable because Docker Desktop is not running.
- **Impact:** Could not reconcile whether `profiles_leaderboard_backup_33m8` exists, create/populate it, or verify row counts and RLS.

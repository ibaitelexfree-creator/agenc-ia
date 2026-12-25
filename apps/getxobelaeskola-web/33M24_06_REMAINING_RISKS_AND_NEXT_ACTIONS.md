# 33M24_06_REMAINING_RISKS_AND_NEXT_ACTIONS

**Canonical Execution ID:** `33M-24`

## 1. Remaining Critical / High Risks
- **CRITICAL (BLOCKED):** `getxo-sec-test` PostgreSQL container is not running because Docker Desktop is stopped. Therefore, `prevent_profile_privilege_escalation()`, least-privilege grants, `recalculate_modules_completed`, `get_leaderboard(integer)`, and `profiles_leaderboard_backup_33m8` remain unverified/unapplied in `getxo_sec_test`.
- **HIGH:** `src/app/api/student/leaderboard/route.ts` still depends on the database `get_leaderboard` RPC; once `getxo-sec-test` is running, the RPC itself must be verified to exclude private profiles and mask anonymous UUIDs at the DB layer.

## 2. Exact Next Action
1. Start Docker Desktop on the host and verify `docker exec getxo-sec-test psql -U postgres -d getxo_sec_test -c "SELECT version();"` succeeds.
2. Re-run Stages 1–6 and DB Stage 8 (RT-01–RT-10, RT-40, grants, triggers, concurrency) against `getxo_sec_test`.

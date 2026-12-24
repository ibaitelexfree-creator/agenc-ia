# 07 — ROLLBACK AND RECOVERY ANALYSIS

**Phase:** 33M-15 (Evidence-Based SQL Design Closure — STRICT READ-ONLY)

- **Backup Table (`PROPOSED — NOT EXECUTED`):** `profiles_leaderboard_backup_33m8` (`PK (id)`, `ENABLE/FORCE RLS`, `REVOKE ALL FROM PUBLIC, anon, authenticated`).
- **Recovery Operator (`CATALOG VERIFIED`):** `postgres` and `service_role` retain `rolbypassrls = t`, enabling least-privilege recovery while blocking `authenticated` and `anon`.
- **Selective Restoration:** Preserves post-backup user preference changes to `leaderboard_visibility`.

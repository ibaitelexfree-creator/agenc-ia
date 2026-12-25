# 07 — ROLLBACK RECOVERY FINAL CLOSURE

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)

- **Backup Table (`PROPOSED`):** `profiles_leaderboard_backup_33m8` (`PK (id)`, `ENABLE/FORCE RLS`, `REVOKE ALL FROM PUBLIC, anon, authenticated`).
- **Recovery Operator (`CATALOG VERIFIED`):** `postgres` and `service_role` retain `rolbypassrls = t`, enabling least-privilege recovery while blocking `authenticated` and `anon`.
- **Selective Restoration:** Preserves post-backup user preference changes to `leaderboard_visibility`.

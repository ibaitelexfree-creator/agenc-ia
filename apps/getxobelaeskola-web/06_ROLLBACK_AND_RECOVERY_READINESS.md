# 06 — ROLLBACK AND RECOVERY READINESS

**Phase:** 33M-10 (Implementation Readiness Gate — STRICT READ-ONLY)

- **Backup Table (`PROPOSED`):** `profiles_leaderboard_backup_33m8` with `PRIMARY KEY (id)`, `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated`.
- **Effective Permissions (`CATALOG VERIFIED`):** `postgres` and `service_role` retain `rolbypassrls = t`, allowing least-privilege recovery while blocking `authenticated` and `anon`.
- **Selective Restoration:** Preserves post-backup user preference changes to `leaderboard_visibility`.
- **Readiness Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED** (Dry-run `RT-40` pending).

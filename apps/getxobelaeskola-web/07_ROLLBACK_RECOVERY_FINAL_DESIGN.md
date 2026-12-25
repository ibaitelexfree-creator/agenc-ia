# 07 — ROLLBACK RECOVERY FINAL DESIGN

**Phase:** 33M-13 (SQL Evidence Verification & Design Closure — STRICT READ-ONLY)

- **Backup Table (`PROPOSED`):** `profiles_leaderboard_backup_33m8` with `PRIMARY KEY (id)`, `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated`.
- **Permissions (`CATALOG VERIFIED`):** `postgres` and `service_role` retain `rolbypassrls = t`, allowing least-privilege recovery while blocking `authenticated` and `anon`.
- **Selective Restoration:** Preserves post-backup user preference changes to `leaderboard_visibility`.

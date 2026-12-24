# PHASE_33M19_05 — ROLLBACK RECOVERY DESIGN

**Phase:** 33M-19 (STRICT READ-ONLY)
- **Backup Object (`SQL PROPOSED`):** `public.profiles_leaderboard_backup_33m8` (`PK (id)`, `ENABLE/FORCE RLS`, `REVOKE ALL FROM PUBLIC, anon, authenticated`; `postgres`/`service_role` retain `rolbypassrls = t`).
- **Selective Restoration:** Preserves post-backup user preference changes (`WHERE p.leaderboard_visibility = 'private' AND b.leaderboard_visibility IS DISTINCT FROM 'private'`).
- **Decision:** **PARTIAL PASS** (Design complete; dry-run `RT-40` `UNVERIFIED`).

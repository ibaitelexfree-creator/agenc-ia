# 33M20_05 — ROLLBACK READINESS AUDIT

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Target Design:** `public.profiles_leaderboard_backup_33m8`  
**Decision:** **PARTIAL PASS** (Design complete; `NOT INSTALLED`; dry-run `RT-40` `NOT VERIFIED`)

---

## 1. Rollback Design Assessment

Source: `09_PHASE_33M18_COMPLETE_ROLLBACK_SQL.md`, `PHASE_33M19_05_ROLLBACK_RECOVERY_DESIGN.md`

| Check | Assessment | Status |
|---|---|---|
| Affected columns backed up | Backs up `id`, `leaderboard_visibility`, `modules_completed`, plus `version_id` (`'33m8'`) and `backed_up_at`. | `SQL PROPOSED` |
| Preserves legitimate later changes | Selective restoration `WHERE p.id = b.id AND p.leaderboard_visibility = 'private' AND b.leaderboard_visibility IS DISTINCT FROM 'private'` avoids overwriting non-private post-backup changes. | `SQL PROPOSED` |
| Backup table RLS & ACL | `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `REVOKE ALL ON public.profiles_leaderboard_backup_33m8 FROM PUBLIC, anon, authenticated`. | `SQL PROPOSED` |
| Recovery permissions | `postgres` and `service_role` retain `rolbypassrls = t` (`CATALOG VERIFIED`), enabling administrative recovery. | `CATALOG VERIFIED` / `SQL PROPOSED` |
| Failure scenario survival | Stored as a permanent table in `public`; survives transaction rollbacks and container restarts if committed prior to migration. | `INFERRED` |
| Newly created profiles & missing backup records | `UPDATE ... FROM` inner join on `p.id = b.id` safely skips newly created profiles that have no backup row. | `SQL PROPOSED` |
| Completeness vs. selectivity | **Selective** (restores `leaderboard_visibility` where changed to `'private'`; does not automatically restore `modules_completed` unless a separate statement is run). | `SQL PROPOSED` |

**Untested Recovery Warning:**  
All backup creation and restoration SQL statements are **UNTESTED** (`RT-40` dry-run `NOT VERIFIED`). No backup table was created and no restoration SQL was executed.

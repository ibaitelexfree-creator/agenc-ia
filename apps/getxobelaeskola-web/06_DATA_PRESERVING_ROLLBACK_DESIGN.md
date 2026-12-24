# 06 — DATA-PRESERVING ROLLBACK DESIGN

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)

---

## F1. Critique of Previous Backup Design

The Phase 33M-3 proposal:
```sql
CREATE TABLE IF NOT EXISTS public.profiles_leaderboard_backup AS
SELECT id, leaderboard_visibility, modules_completed, now() AS backed_up_at
FROM public.profiles;
```
is **insufficient** because:
1. `CREATE TABLE IF NOT EXISTS` silently skips refreshing if the table already exists from an earlier run (stale data).
2. No primary key or index on `id`, making restoration joins slow.
3. No RLS enabled on `profiles_leaderboard_backup` (potential data exposure if `PUBLIC` or `authenticated` can read it).
4. Overwrites legitimate post-migration user preference changes to `leaderboard_visibility` if restored blindly.

---

## F2. Data-Preserving Restoration Design (Not Executed)

1. **Pre-migration Snapshot:** Create `public.profiles_leaderboard_backup_33m4` inside a `BEGIN` transaction with `PRIMARY KEY (id)` and `ENABLE ROW LEVEL SECURITY` (no policies = `postgres`/`service_role` only).
2. **Selective Restoration:**
   - Only restore `leaderboard_visibility` for rows where `p.leaderboard_visibility = 'private'` (default) AND `b.leaderboard_visibility IS DISTINCT FROM 'private'` (preserving any user who actively changed their preference post-migration).
   - Recalculate `modules_completed` from `progreso_alumno` rather than restoring stale backup counts.
   - Handle newly created profiles (`LEFT JOIN` — leave at default) and deleted profiles (ignore).

---

## F3. Rollback Options Comparison (0.0 – 10.0)

| Option | Data Safety | Reliability | Complexity | Recovery Time | Op Risk | Avg |
|---|---|---|---|---|---|---|
| 1. Transactional migration rollback | 9.5 | 9.5 | 9.0 | 9.5 | 8.5 | **9.20** |
| 2. Backup-table restoration | 7.0 | 7.5 | 6.5 | 7.5 | 6.0 | 6.90 |
| 3. Snapshot / PITR recovery | 9.5 | 9.0 | 5.0 | 4.0 | 7.0 | 6.90 |
| 4. Forward-fix migration | 8.5 | 8.5 | 7.5 | 8.0 | 8.0 | 8.10 |
| 5. Hybrid (Transactional + Forward-fix) | 9.0 | 9.0 | 7.0 | 8.5 | 8.5 | 8.40 |

---

## F4. Mandatory Rollback Validation Checklist

1. Row count match (`profiles` vs `profiles_leaderboard_backup_33m4`).
2. Missing/unexpected IDs check (`EXCEPT`).
3. `NULL` and `CHECK` constraint validation on `leaderboard_visibility`.
4. Counter accuracy check against `progreso_alumno`.
5. Trigger (`trg_prevent_profile_privilege_escalation`, `trigger_update_modules_completed`) and RLS policy state verification.

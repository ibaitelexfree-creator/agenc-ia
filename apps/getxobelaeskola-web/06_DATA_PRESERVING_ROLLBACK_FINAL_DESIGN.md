# 06 — DATA-PRESERVING ROLLBACK FINAL DESIGN

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness)

---

## 8.2 & 8.3 Backup & Selective Restoration SQL (Not Executed)

```sql
-- 1. Pre-migration backup (inside transaction, RLS-protected)
CREATE TABLE public.profiles_leaderboard_backup_33m5 (
  id uuid PRIMARY KEY,
  leaderboard_visibility text,
  modules_completed integer,
  backed_up_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles_leaderboard_backup_33m5 ENABLE ROW LEVEL SECURITY;

INSERT INTO public.profiles_leaderboard_backup_33m5 (id, leaderboard_visibility, modules_completed)
SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;
```

**Selective Restoration:**
- Restore `leaderboard_visibility` only where `p.leaderboard_visibility = 'private'` (default) and `b.leaderboard_visibility IS DISTINCT FROM 'private'`, preserving post-backup user preference changes.
- Recalculate `modules_completed` from `progreso_alumno` rather than restoring stale counts.

## 8.5 Recovery Comparison (0.0 – 10.0)
- Transactional rollback: **9.20**
- Hybrid (Transactional + Forward-fix): **8.40**
- Forward-fix migration: **8.10**
- Backup-table restoration: **6.90**
- PITR: **6.90**

# 06 — COMPLETE DATA-PRESERVING ROLLBACK DESIGN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 9.2 & 9.3 Complete Backup Specification & SQL (PROPOSED ONLY — NOT EXECUTED)

```sql
CREATE TABLE public.profiles_leaderboard_backup_33m6 (
  id uuid PRIMARY KEY,
  leaderboard_visibility text,
  modules_completed integer,
  version_id text NOT NULL DEFAULT '33m6',
  backed_up_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles_leaderboard_backup_33m6 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles_leaderboard_backup_33m6 FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles_leaderboard_backup_33m6 FROM PUBLIC, anon, authenticated;

INSERT INTO public.profiles_leaderboard_backup_33m6 (id, leaderboard_visibility, modules_completed)
SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;
```

## 9.4 Selective Restoration SQL (PROPOSED ONLY — NOT EXECUTED)

```sql
-- Preserve post-backup user preference changes; only restore rows still at default 'private'
UPDATE public.profiles p
SET leaderboard_visibility = b.leaderboard_visibility
FROM public.profiles_leaderboard_backup_33m6 b
WHERE p.id = b.id
  AND p.leaderboard_visibility = 'private'
  AND b.leaderboard_visibility IS DISTINCT FROM 'private';
```

## 9.5 Recovery Alternatives (0.0 – 10.0)
- Transactional rollback: **9.20** | Hybrid: **8.40** | Forward-fix: **8.10** | Backup-table: **6.90** | PITR: **6.90**.

# 09 — PHASE 33M-18 COMPLETE ROLLBACK SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE TABLE public.profiles_leaderboard_backup_33m8 (
  id uuid PRIMARY KEY,
  leaderboard_visibility text,
  modules_completed integer,
  version_id text NOT NULL DEFAULT '33m8',
  backed_up_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles_leaderboard_backup_33m8 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles_leaderboard_backup_33m8 FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles_leaderboard_backup_33m8 FROM PUBLIC, anon, authenticated;

INSERT INTO public.profiles_leaderboard_backup_33m8 (id, leaderboard_visibility, modules_completed)
SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;

-- Selective restoration (preserves post-backup user preference changes)
UPDATE public.profiles p
SET leaderboard_visibility = b.leaderboard_visibility
FROM public.profiles_leaderboard_backup_33m8 b
WHERE p.id = b.id AND p.leaderboard_visibility = 'private' AND b.leaderboard_visibility IS DISTINCT FROM 'private';
```
- `postgres` and `service_role` retain `rolbypassrls = t` (`CATALOG VERIFIED`).

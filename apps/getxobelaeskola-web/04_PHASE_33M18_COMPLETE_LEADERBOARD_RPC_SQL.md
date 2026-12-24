# 04 — PHASE 33M-18 COMPLETE LEADERBOARD RPC SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count integer DEFAULT 50)
RETURNS TABLE (
  id uuid, rank bigint, nombre text, apellidos text, avatar_url text,
  total_xp integer, current_streak integer, modules_completed integer, is_current_user boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT
    CASE WHEN p.leaderboard_visibility = 'anonymous' AND NOT (auth.uid() IS NOT NULL AND p.id = auth.uid()) THEN NULL ELSE p.id END AS id,
    ROW_NUMBER() OVER (ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC) AS rank,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN 'Navegante Anónimo' ELSE p.nombre END AS nombre,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN '' ELSE p.apellidos END AS apellidos,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN NULL ELSE p.avatar_url END AS avatar_url,
    COALESCE(p.total_xp, 0) AS total_xp, COALESCE(p.current_streak, 0) AS current_streak, COALESCE(p.modules_completed, 0) AS modules_completed,
    (auth.uid() IS NOT NULL AND p.id = auth.uid()) AS is_current_user
  FROM public.profiles p WHERE p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$$;
REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;
```
- **Routes:** `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` require update to call `get_leaderboard(50)`.

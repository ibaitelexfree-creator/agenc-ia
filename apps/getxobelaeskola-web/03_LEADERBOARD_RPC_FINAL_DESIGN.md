# 03 — LEADERBOARD RPC FINAL DESIGN

**Phase:** 33M-13 (SQL Evidence Verification & Design Closure — STRICT READ-ONLY)
**Target:** `public.get_leaderboard(limit_count int DEFAULT 50)`

```sql
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count int DEFAULT 50)
RETURNS TABLE (
  id uuid, rank bigint, nombre text, apellidos text, avatar_url text,
  total_xp int, current_streak int, modules_completed int, is_current_user boolean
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
REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;
```

- **Routes (`SOURCE VERIFIED`):** `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` require modification to call `get_leaderboard`.

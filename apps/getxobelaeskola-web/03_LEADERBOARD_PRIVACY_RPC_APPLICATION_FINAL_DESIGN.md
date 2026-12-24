# 03 — LEADERBOARD PRIVACY, RPC & APPLICATION FINAL DESIGN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 6.1 & 6.2 Inspected Consumers & Privacy Findings (STATIC VERIFIED)

- `src/app/api/academy/leaderboard/route.ts:41-53`: Leaks real `id` (UUID) for `anonymous` users.
- `src/app/api/student/leaderboard/route.ts:16-37` + `20260222_leaderboard.sql:5-32`: `get_leaderboard()` returns all profiles (including `public_profile = false`) and real `id` (UUIDs).
- `src/app/api/academy/leaderboard/settings/route.ts`: Updates `leaderboard_visibility` (`'public' | 'anonymous' | 'private'`) for `user.id`.

---

## 6.3 Complete Proposed RPC (PROPOSED ONLY — NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count int DEFAULT 50)
RETURNS TABLE (
  id uuid,
  rank bigint,
  nombre text,
  apellidos text,
  avatar_url text,
  total_xp int,
  current_streak int,
  modules_completed int,
  is_current_user boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    CASE
      WHEN p.leaderboard_visibility = 'anonymous' AND p.id <> auth.uid() THEN NULL
      ELSE p.id
    END AS id,
    ROW_NUMBER() OVER (ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC) AS rank,
    CASE
      WHEN p.leaderboard_visibility = 'anonymous' THEN 'Navegante Anónimo'
      ELSE p.nombre
    END AS nombre,
    CASE
      WHEN p.leaderboard_visibility = 'anonymous' THEN ''
      ELSE p.apellidos
    END AS apellidos,
    CASE
      WHEN p.leaderboard_visibility = 'anonymous' THEN NULL
      ELSE p.avatar_url
    END AS avatar_url,
    COALESCE(p.total_xp, 0) AS total_xp,
    COALESCE(p.current_streak, 0) AS current_streak,
    COALESCE(p.modules_completed, 0) AS modules_completed,
    (p.id = auth.uid()) AS is_current_user
  FROM public.profiles p
  WHERE p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC
  LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$$;

REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;
```

---

## 6.4 Route Specifications (NOT MODIFIED)

- **`src/app/api/academy/leaderboard/route.ts`:** Replace `.from('profiles').select(...)` with `supabase.rpc('get_leaderboard', { limit_count: 50 })`.
- **`src/app/api/student/leaderboard/route.ts`:** Call `supabase.rpc('get_leaderboard', { limit_count: 50 })` and remove redundant JS masking.

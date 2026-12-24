# 01 — LEADERBOARD PRIVACY RPC CORRECTED DESIGN

**Phase:** 33M-8 (Technical Design Correction — STRICT READ-ONLY)
**Target:** `public.get_leaderboard(limit_count int DEFAULT 50)`

---

## 1. Original Defect & Root Cause (STATIC VERIFIED)
Phase 33M-7 proposed:
```sql
CASE
  WHEN p.leaderboard_visibility = 'anonymous' AND p.id <> auth.uid() THEN NULL
  ELSE p.id
END AS id
```
**Root Cause:** In SQL three-valued logic, when `auth.uid()` is `NULL` (anonymous/unauthenticated or missing JWT), `p.id <> NULL` evaluates to `UNKNOWN`, which is falsy in `CASE WHEN`, causing the `ELSE p.id` branch to execute and **leak the real user UUID**.

---

## 2. Complete Corrected SQL Proposal (PROPOSED ONLY — NOT EXECUTED)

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
      WHEN p.leaderboard_visibility = 'anonymous'
           AND NOT (auth.uid() IS NOT NULL AND p.id = auth.uid()) THEN NULL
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
    (auth.uid() IS NOT NULL AND p.id = auth.uid()) AS is_current_user
  FROM public.profiles p
  WHERE p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC
  LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$$;

REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;
```

---

## 3. Scenario-by-Scenario Behavior Matrix

| Scenario | Expected Behavior |
|---|---|
| Anonymous visitor (`auth.uid() IS NULL`) | Blocked by `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;` (fail-closed) |
| Authenticated user viewing public profile | Returns `id`, `nombre`, `apellidos`, `avatar_url`, `total_xp`, `current_streak`, `modules_completed` |
| Authenticated user viewing own anonymous profile | `auth.uid() IS NOT NULL AND p.id = auth.uid()` is TRUE -> returns own `id`, `is_current_user = true` |
| Authenticated user viewing another anonymous profile | `id = NULL`, `nombre = 'Navegante Anónimo'`, `apellidos = ''`, `avatar_url = NULL`, `is_current_user = false` |
| Authenticated user viewing private / NULL profile | Excluded by `WHERE p.leaderboard_visibility IN ('public', 'anonymous')` |
| Missing or malformed JWT | `auth.uid()` is `NULL`, `authenticated` role not granted -> fail-closed |

**Final Design Decision:** **ACCEPTED — DESIGN ONLY** (Runtime verification: `NOT EXECUTED — AUTHORIZATION REQUIRED`).

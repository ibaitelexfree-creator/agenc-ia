# 33M20_02 — LEADERBOARD PRIVACY AUDIT

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Targets:** `src/app/api/academy/leaderboard/route.ts`, `src/app/api/student/leaderboard/route.ts`, `public.get_leaderboard(integer)`  
**Decision:** **PARTIAL PASS** (RPC design complete; routes still expose UUIDs; RPC `NOT INSTALLED`; runtime `NOT VERIFIED`)

---

## 1. Existing Application Routes (`SOURCE CODE VERIFIED`)

1. **`src/app/api/academy/leaderboard/route.ts` (lines 27–64):**
   - Queries `public.profiles` directly with `.neq('leaderboard_visibility', 'private')`.
   - For `leaderboard_visibility === 'anonymous'` (lines 41–53), masks `nombre` (`'Navegante Anónimo'`), `apellidos` (`''`), and `avatar_url` (`null`), **but still returns `id: p.id` (real profile UUID)**.
2. **`src/app/api/student/leaderboard/route.ts` (lines 16–37):**
   - Calls `supabase.rpc('get_leaderboard', { limit_count: 50 })`.
   - Maps `leaderboard` and masks `nombre`, `apellidos`, `avatar_url` when `!entry.public_profile && entry.id !== user.id`, **but spreads `...entry`, preserving `entry.id` (real profile UUID)** if returned by the RPC.
   - Note: The route also references `entry.public_profile`, whereas the proposed `get_leaderboard` RPC returns `is_current_user` rather than `public_profile`.

## 2. Proposed `public.get_leaderboard(integer)` RPC (`SQL PROPOSED` — NOT INSTALLED)

Source: `04_PHASE_33M18_COMPLETE_LEADERBOARD_RPC_SQL.md`

- **Installation Status:** Proposed only (`NOT INSTALLED` in `getxo_sec_test`).
- **Anonymous UUID Disclosure:** `CASE WHEN p.leaderboard_visibility = 'anonymous' AND NOT (auth.uid() IS NOT NULL AND p.id = auth.uid()) THEN NULL ELSE p.id END AS id` — returns `NULL` for other users' anonymous profiles.
- **Private-Profile Exclusion:** `WHERE p.leaderboard_visibility IN ('public', 'anonymous')` — excludes `private` profiles.
- **Current-User Identification:** `(auth.uid() IS NOT NULL AND p.id = auth.uid()) AS is_current_user`.
- **Null `auth.uid()` Behavior:** `auth.uid() IS NOT NULL` guards prevent `NULL = p.id` from evaluating to `TRUE`; `is_current_user` is `FALSE` when `auth.uid()` is `NULL`.
- **Deterministic Ranking:** `ROW_NUMBER() OVER (ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC) AS rank`.
- **Limit Boundaries:** `LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100)` (clamped between 1 and 100, default 50).
- **SECURITY DEFINER, Ownership, ACL & `search_path`:** `SECURITY DEFINER SET search_path = public, pg_temp`; `REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;`.
- **Underlying Table Access:** Reads `public.profiles` inside `SECURITY DEFINER`, avoiding direct `profiles SELECT` exposure to `authenticated` for leaderboard queries.

## 3. Privacy Matrix

| Visibility | Anonymous visitor (`auth.uid() IS NULL`) | Authenticated other user (`auth.uid() != p.id`) | Profile owner (`auth.uid() = p.id`) |
|---|---|---|---|
| `public` | **Route (`academy`):** 401 (`requireAuth()`). **RPC:** `EXECUTE` revoked from `PUBLIC`/`anon`; if called, `id`, `nombre`, `apellidos`, `avatar_url` visible. | **Route (`academy`):** Real `id`, `nombre`, `apellidos`, `avatar_url` visible. **RPC:** Real `id`, `nombre`, `apellidos`, `avatar_url` visible; `is_current_user = false`. | **Route (`academy`):** Real `id`, `nombre`, `apellidos`, `avatar_url` visible; `is_current_user = true`. **RPC:** Same. |
| `anonymous` | **Route (`academy`):** 401. **RPC:** `EXECUTE` revoked from `PUBLIC`/`anon`. | **Route (`academy`):** **EXPOSES real `id` (UUID)**; masks name/avatar. **RPC (proposed):** `id = NULL`, `nombre = 'Navegante Anónimo'`, `apellidos = ''`, `avatar_url = NULL`. | **Route (`academy`):** Real `id` visible; masks name/avatar. **RPC (proposed):** Real `id` visible, `is_current_user = true`, name/avatar masked. |
| `private` | **Route (`academy`):** 401. **RPC:** `EXECUTE` revoked from `PUBLIC`/`anon`. | **Route (`academy`):** Excluded (`neq('leaderboard_visibility', 'private')`). **RPC (proposed):** Excluded (`IN ('public', 'anonymous')`). | **Route (`academy`):** Excluded. **RPC (proposed):** Excluded. |

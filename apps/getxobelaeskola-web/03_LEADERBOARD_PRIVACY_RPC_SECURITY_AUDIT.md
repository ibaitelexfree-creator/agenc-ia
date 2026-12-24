# 03 — LEADERBOARD PRIVACY AND RPC SECURITY AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)

---

## C1. Visibility & Privacy Analysis (STATIC VERIFIED)

Inspected all leaderboard consumers in the repository:
- `src/app/api/academy/leaderboard/route.ts`
- `src/app/api/academy/leaderboard/settings/route.ts`
- `src/app/api/student/leaderboard/route.ts`
- `supabase/migrations/20260222_leaderboard.sql`
- `supabase/migrations/20260222_leaderboard_system.sql`

### Critical Privacy Findings
1. **Anonymous UUID Exposure (`src/app/api/academy/leaderboard/route.ts:41-53`):**
   When `p.leaderboard_visibility === 'anonymous'`, the endpoint masks `nombre` to `'Navegante Anónimo'` and `avatar_url` to `null`, **but still returns `id: p.id` (the real user UUID)**! Any authenticated user can correlate `id` across requests or other endpoints.
2. **Private User & UUID Exposure (`src/app/api/student/leaderboard/route.ts:16-37` + `20260222_leaderboard.sql:5-32`):**
   `get_leaderboard(limit_count)` is `SECURITY DEFINER` and returns **all** profiles (including `public_profile = false`), exposing `p.id`, `p.nombre`, `p.apellidos`, `p.avatar_url`, `xp`, `current_streak`, `modules_completed` to PostgREST/RPC callers. The API route only masks `nombre/apellidos/avatar_url` in JS, **still returning `id` (real UUID)** and private users' XP/streak/module counts!
3. **Indirect Identification:** Even without `id`, exposing exact `total_xp`, `current_streak`, and `modules_completed` allows rank-order correlation if a user switches between `public` and `anonymous`, or if `total_xp` is visible elsewhere.

---

## C2. RPC vs Restricted View Architecture

| Option | Exposure | Auth | SQLi Risk | Search Path | Anon Identity | Perf | Complexity |
|---|---|---|---|---|---|---|---|
| 1. `SECURITY DEFINER` RPC (Recommended) | Minimal (only public/anon rows, no real UUID for anon) | `auth.uid()` checked | None (parameterized) | `public, pg_temp` | Ephemeral/hashed `anon_<hash>` | High | Medium |
| 2. Restricted View | Requires `GRANT SELECT` on underlying or `security_invoker` | RLS-dependent | None | N/A | Hard to mask per-row | High | Low |
| 3. Server-side `service_role` query | High if API bug; bypasses RLS | App-layer only | None | N/A | App-masked | High | Low |
| 4. Authenticated query + RLS | Exposes all columns unless column-restricted | RLS | None | N/A | Cannot mask `id` in RLS | Medium | High |

### Recommended `SECURITY DEFINER` RPC Design (Not Executed)
- Return `CASE WHEN p.leaderboard_visibility = 'anonymous' THEN NULL ELSE p.id END` (or an ephemeral `md5(p.id::text || date_trunc('day', now())::text)`).
- Filter `WHERE p.leaderboard_visibility IN ('public', 'anonymous')`.
- `SET search_path = public, pg_temp`.
- `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;`

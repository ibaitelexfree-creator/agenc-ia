# 07 — APPLICATION COMPATIBILITY AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)

---

## G1. Inspected Routes & Components (STATIC VERIFIED)

1. **`src/app/api/academy/leaderboard/route.ts`:**
   - Uses `requireAuth()` and `createClient()` (authenticated user context).
   - Queries `public.profiles` directly: `.select('id, nombre, apellidos, avatar_url, xp, total_xp, current_streak, modules_completed, leaderboard_visibility').neq('leaderboard_visibility', 'private')`.
   - **Compatibility Issues:**
     - Fails in `getxo_sec_test` because `modules_completed`, `leaderboard_visibility`, and `current_streak` are missing from `profiles` (CATALOG VERIFIED).
     - Fails under RLS because `Perfiles propios` only allows `auth.uid() = id` (other users' rows are hidden).
     - Leaks `id` (real UUID) for `anonymous` users (line 43).
2. **`src/app/api/academy/leaderboard/settings/route.ts`:**
   - Validates `visibility` in `['public', 'anonymous', 'private']` and updates `profiles.leaderboard_visibility` where `id = user.id`.
   - Compatible with Option C-v2 (non-protected column) and `Actualizar perfil propio` RLS.
3. **`src/app/api/student/leaderboard/route.ts`:**
   - Calls `supabase.rpc('get_leaderboard', { limit_count: 50 })`.
   - Leaks `id` (real UUID) and private users' stats.
4. **G2–G5 Consumers:**
   - `src/app/api/legal/consent/route.ts` (`legal_consents` `INSERT`)
   - `src/app/api/admin/sessions/update/route.ts` (`session_edits` `INSERT`)
   - `src/app/api/webhook/route.ts` (`stripe_audit_logs` via `service_role`)
   - `src/app/api/student/dashboard-stats/route.ts` (`inscripciones` `SELECT`)

**Verdict:** Application routes **REQUIRE MODIFICATION** (switch `academy/leaderboard` and `student/leaderboard` to a privacy-safe `SECURITY DEFINER` RPC).

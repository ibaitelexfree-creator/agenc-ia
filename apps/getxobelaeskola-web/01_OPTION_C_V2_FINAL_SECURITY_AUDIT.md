# 01 — OPTION C-v2 FINAL SECURITY AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)
**Target:** `public.prevent_profile_privilege_escalation()` and `trg_prevent_profile_privilege_escalation`
**Environment:** `getxo-sec-test` / `getxo_sec_test` (PostgreSQL 15.20, `127.0.0.1:54322`, Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`)

---

## A1. SECURITY DEFINER Identity & Catalog Verification

### Observed Database State (CATALOG VERIFIED)
Querying `pg_proc`, `pg_namespace`, `pg_roles`, and `pg_trigger` in `getxo_sec_test`:

- **Function:** `public.prevent_profile_privilege_escalation()`
  - **Owner (`proowner`):** `postgres` (`rolsuper = t`, `rolbypassrls = t`)
  - **`prosecdef`:** `true` (`SECURITY DEFINER`)
  - **`proconfig`:** `{"search_path=public, pg_temp"}`
  - **`proacl`:** `NULL` (default `PUBLIC` execute privilege)
- **Trigger:** `trg_prevent_profile_privilege_escalation` on `public.profiles`
  - **`tgenabled`:** `'O'` (Origin/Enabled)
  - **Definition:** `CREATE TRIGGER trg_prevent_profile_privilege_escalation BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION prevent_profile_privilege_escalation()`
- **Installed Function Body (`pg_get_functiondef`):**
  ```sql
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;
  ```
- **Critical Vulnerability Confirmed (CATALOG VERIFIED):** Because `prevent_profile_privilege_escalation()` is `SECURITY DEFINER` and owned by `postgres`, PostgreSQL 15 sets `current_user` (and `current_role`) to `'postgres'` for the entire execution of the function, regardless of who invoked the `UPDATE`. Consequently, `current_user IN ('postgres', 'supabase_admin', 'service_role')` **always evaluates to `TRUE`**, completely bypassing all privilege escalation checks for every user.

### PostgreSQL 15 Execution Contexts (CATALOG VERIFIED + AUTHORITATIVE PG15 BEHAVIOR)
| Context | `session_user` | `current_user` (inside `SECURITY DEFINER` owned by `postgres`) | `auth.role()` | `auth.uid()` |
|---|---|---|---|---|
| PostgREST `authenticated` user | `authenticator` (prod) / `authenticated` (local) | `postgres` | `'authenticated'` | User UUID |
| PostgREST `anon` user | `authenticator` (prod) / `anon` (local) | `postgres` | `'anon'` | `NULL` |
| PostgREST `service_role` JWT | `authenticator` (prod) | `postgres` | `'service_role'` | `NULL` |
| Direct `postgres` connection | `postgres` | `postgres` | `'postgres'` (no JWT) | `NULL` |
| Direct `supabase_admin` connection | `supabase_admin` | `postgres` | `'supabase_admin'` (no JWT) | `NULL` |

*(Note: `auth.uid()` and `auth.role()` in `getxo_sec_test` are `SQL STABLE` functions reading `auth.jwt() ->> 'sub'` and `COALESCE(NULLIF(auth.jwt() ->> 'role', ''), current_user::text)` respectively — CATALOG VERIFIED.)*

---

## A2. Bypass Verification (Option C-v2)

Option C-v2 proposes replacing the broken `current_user` check with:
```sql
IF auth.role() = 'service_role'
   OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
  RETURN NEW;
END IF;
```

### Evaluation Across All 10 Contexts
1. **Authenticated non-admin user:** `auth.role()` is `'authenticated'`, `session_user` is `authenticator` (or `authenticated`), `auth.uid()` is non-NULL. **Cannot satisfy either bypass.**
2. **Authenticated administrator:** Same as above; bypasses neither condition, proceeds to `v_is_admin` check.
3. **Service-role JWT:** `auth.role() = 'service_role'` is `TRUE`. **Allowed (Trusted: signed by Supabase JWT secret).**
4. **Direct PostgreSQL superuser (`postgres`):** `session_user = 'postgres'` and `auth.uid() IS NULL` (no JWT). **Allowed.**
5. **Migration connection:** Runs as `postgres` or `supabase_admin` with `auth.uid() IS NULL`. **Allowed.**
6. **PostgREST `authenticator` connection:** `session_user` is `authenticator` (not in `('postgres', 'supabase_admin')`). Even if `auth.uid()` is `NULL`, `session_user` check fails. **Cannot bypass.**
7. **Connection pooler (Supavisor/PgBouncer):** Preserves `session_user = authenticator` for PostgREST; `SET LOCAL ROLE` only changes `current_user`, never `session_user`. **Safe.**
8. **Missing or malformed JWT claims:** `auth.uid()` is `NULL`, `auth.role()` falls back to `current_user::text` (`authenticated` or `anon`, NOT `service_role`). **Cannot bypass.**
9. **Anonymous user (`anon`):** `auth.role() = 'anon'`, `session_user` is `authenticator`/`anon`. **Cannot bypass.**
10. **Unexpected execution context (e.g., `SECURITY DEFINER` function owned by `postgres` called by `authenticated`):** `session_user` remains `authenticator`/`authenticated` and `auth.uid()` remains the caller's UUID. **Cannot bypass.**

---

## A3. Administrative Privilege Escalation & RLS Interaction

- **Catalog Finding (CATALOG VERIFIED):** `public.profiles` has RLS enabled (`relrowsecurity = t`) with 3 policies:
  - `Actualizar perfil propio` (`UPDATE`, `polroles = {-} (PUBLIC)`, `USING (auth.uid() = id)`)
  - `Perfiles propios` (`SELECT`, `polroles = {-} (PUBLIC)`, `USING (auth.uid() = id)`)
  - `Users can view own profile` (`SELECT`, `polroles = {authenticated}`, `USING (auth.uid() = id)`)
- **Gap Identified:** There is **no** admin `UPDATE` RLS policy on `public.profiles`. Therefore, an authenticated admin using the standard Supabase client cannot update another user's `rol`, `xp`, `total_xp`, or `tenant_id`—RLS blocks the row before the trigger even runs. Admin updates must either use `service_role` or a dedicated tenant-scoped admin RLS policy must be added.
- **Cross-user protection:** A normal authenticated user is blocked from updating another user's profile by `Actualizar perfil propio` (`auth.uid() = id`).

---

## A4. Trigger Integrity

- `trg_prevent_profile_privilege_escalation` is `BEFORE UPDATE FOR EACH ROW` (`tgenabled = 'O'`).
- `prevent_profile_privilege_escalation()` does not execute `UPDATE` on `public.profiles`, so **trigger recursion is impossible**.
- `SET search_path TO 'public', 'pg_temp'` is set in `proconfig` (CATALOG VERIFIED), preventing search_path hijacking.

---

## A5. Required Future Runtime Tests (NOT EXECUTED — Read-Only Phase)

| # | Test | Connection / JWT | SQL Operation | Expected SQLSTATE | Expected State | Property Tested |
|---|---|---|---|---|---|---|
| 1 | Non-admin modifies own `rol` | `authenticated`, `sub=user1`, `role=authenticated` | `UPDATE profiles SET rol='admin' WHERE id=user1` | `42501` | Unchanged | Privilege escalation prevention |
| 2 | Non-admin modifies own `xp` | `authenticated`, `sub=user1`, `role=authenticated` | `UPDATE profiles SET xp=9999 WHERE id=user1` | `42501` | Unchanged | XP tampering prevention |
| 3 | Non-admin modifies `total_xp` | `authenticated`, `sub=user1`, `role=authenticated` | `UPDATE profiles SET total_xp=9999 WHERE id=user1` | `42501` | Unchanged | Total XP tampering prevention |
| 4 | Non-admin modifies `leaderboard_visibility` | `authenticated`, `sub=user1`, `role=authenticated` | `UPDATE profiles SET leaderboard_visibility='public' WHERE id=user1` | `00000` (Success) | Updated | Non-protected column mutability |
| 5 | Non-admin modifies another user's `rol` | `authenticated`, `sub=user1`, `role=authenticated` | `UPDATE profiles SET rol='admin' WHERE id=user2` | `00000` (0 rows affected by RLS) | Unchanged | Cross-user RLS isolation |
| 6 | Admin changes permitted `rol` | `authenticated`, `sub=admin1`, `role=authenticated` | `UPDATE profiles SET rol='instructor' WHERE id=user1` | `00000` (0 rows unless admin RLS added) | Unchanged without admin RLS | Admin RLS + trigger interaction |
| 7 | Service-role JWT updates protected fields | `service_role`, `role=service_role`, `sub=NULL` | `UPDATE profiles SET xp=100 WHERE id=user1` | `00000` (Success) | Updated | Service-role bypass |
| 8 | Ordinary user attempts service bypass | `authenticated`, `sub=user1`, `role=authenticated` | `SET LOCAL role service_role` (blocked) / `UPDATE profiles SET rol='admin'` | `42501` | Unchanged | `session_user` bypass resistance |
| 9 | Direct admin migration session | `postgres`, no JWT (`auth.uid() IS NULL`) | `UPDATE profiles SET rol='admin' WHERE id=user1` | `00000` (Success) | Updated | Direct migration bypass |
| 10 | Anonymous request attempts modification | `anon`, `role=anon`, `sub=NULL` | `UPDATE profiles SET rol='admin' WHERE id=user1` | `42501` / 0 rows | Unchanged | Anonymous isolation |

---

## A6. Conclusion & Proposed SQL (Not Executed)

Option C-v2 (`session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL`) is **technically sound** and resolves the critical `current_user = 'postgres'` bypass present in `getxo_sec_test`.

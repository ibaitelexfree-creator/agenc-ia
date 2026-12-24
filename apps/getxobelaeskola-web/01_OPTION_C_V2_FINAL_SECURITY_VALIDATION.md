# 01 — OPTION C-v2 FINAL SECURITY VALIDATION

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)
**Target:** `public.prevent_profile_privilege_escalation()` and `trg_prevent_profile_privilege_escalation`
**Environment:** `getxo-sec-test` / `getxo_sec_test` (PostgreSQL 15.20, `127.0.0.1:54322`, Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`)

---

## 4.1 Revalidated Installed Vulnerability (CATALOG VERIFIED)

Direct catalog inspection of `pg_proc`, `pg_namespace`, `pg_roles`, `pg_trigger`, and `pg_policy` in `getxo_sec_test`:
- **Function:** `public.prevent_profile_privilege_escalation()`
  - **Owner (`proowner`):** `postgres` (`rolsuper = t`, `rolbypassrls = t`)
  - **`prosecdef`:** `true` (`SECURITY DEFINER`)
  - **`proconfig`:** `{"search_path=public, pg_temp"}`
  - **`proacl`:** `NULL` (default `PUBLIC` execute)
- **Trigger:** `trg_prevent_profile_privilege_escalation` on `public.profiles`
  - **`tgenabled`:** `'O'` (Enabled)
  - **Definition:** `CREATE TRIGGER trg_prevent_profile_privilege_escalation BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION prevent_profile_privilege_escalation()`
- **Installed Function Body (`pg_get_functiondef`):**
  ```sql
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;
  ```
- **Why It Fails:** Because `prevent_profile_privilege_escalation()` is `SECURITY DEFINER` and owned by `postgres`, PostgreSQL 15 sets `current_user` (and `current_role`) to `'postgres'` for the entire execution of the function, regardless of who invoked the `UPDATE`. Therefore `current_user IN ('postgres', 'supabase_admin', 'service_role')` **always evaluates to `TRUE`**, bypassing all privilege escalation checks for every user.

---

## 4.2 Complete Option C-v2 Proposal (PROPOSED ONLY — NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  -- Option C-v2: Trust only service_role JWT or direct superuser/admin session without JWT
  IF auth.role() = 'service_role'
     OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
        AND rol = 'admin'
        AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id
    ) INTO v_is_admin;
  END IF;

  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501';
    END IF;
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile tenant_id' USING ERRCODE = '42501';
    END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;
```

### Trust Model & Residual Risk (INFERRED)
- **PostgREST / Supavisor:** Connects as `authenticator` (`session_user = 'authenticator'`), uses `SET LOCAL ROLE` to switch `current_user` to `authenticated` or `anon`. `session_user` is never `'postgres'` or `'supabase_admin'`.
- **Service-role JWT:** `auth.role()` reads `auth.jwt() ->> 'role'`, which is cryptographically signed by Supabase JWT secret.
- **Residual Risk:** If a direct `postgres` session has `request.jwt.claims` manually set with a non-null `sub`, `auth.uid() IS NULL` is false, so it falls through to `v_is_admin` (safe fail-closed).

---

## 4.3 Trigger Authorization vs RLS Authorization (CATALOG VERIFIED)

`public.profiles` has RLS enabled (`relrowsecurity = t`) with:
- `Actualizar perfil propio` (`UPDATE`, `polroles = {-}`, `USING (auth.uid() = id)`)
- `Perfiles propios` (`SELECT`, `polroles = {-}`, `USING (auth.uid() = id)`)
- `Users can view own profile` (`SELECT`, `polroles = {authenticated}`, `USING (auth.uid() = id)`)

1. **Normal user updates own profile:** Allowed by RLS (`auth.uid() = id`); protected columns blocked by trigger (`42501`).
2. **Normal user updates another user's profile:** Blocked by RLS (0 rows affected).
3. **Authenticated admin updates another profile:** **Blocked by RLS** (no admin `UPDATE` policy exists).
4. **Admin modifies protected fields:** Only via `service_role` unless a tenant-scoped admin `UPDATE` policy is added.
5. **Service-role:** Bypasses RLS (`rolbypassrls = t`) and bypasses trigger (`auth.role() = 'service_role'`).
6. **Direct admin migration session:** Bypasses RLS (`postgres`) and bypasses trigger (`session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL`).

---

## 4.4 Ten Required Future Runtime Tests (DOCUMENTED ONLY — NOT EXECUTED)

| ID | Purpose | Context / Role / JWT | Operation | Expected Result & SQLSTATE | Trigger / RLS | Property Tested |
|---|---|---|---|---|---|---|
| T1 | Normal user changes own `rol` | `authenticated`, `sub=u1` | `UPDATE profiles SET rol='admin' WHERE id=u1` | Rejected (`42501`), unchanged | Trigger raises `42501` | Role escalation prevention |
| T2 | Normal user changes own `xp` | `authenticated`, `sub=u1` | `UPDATE profiles SET xp=999 WHERE id=u1` | Rejected (`42501`), unchanged | Trigger raises `42501` | XP tampering prevention |
| T3 | Normal user changes `total_xp` | `authenticated`, `sub=u1` | `UPDATE profiles SET total_xp=999 WHERE id=u1` | Rejected (`42501`), unchanged | Trigger raises `42501` | Total XP tampering prevention |
| T4 | Normal user modifies another profile | `authenticated`, `sub=u1` | `UPDATE profiles SET rol='admin' WHERE id=u2` | 0 rows affected (`00000`), unchanged | RLS `Actualizar perfil propio` | Cross-user isolation |
| T5 | Normal user attempts service bypass | `authenticated`, `sub=u1` | `SET LOCAL role service_role` / `UPDATE` | Rejected (`42501`), unchanged | `session_user` check | Bypass resistance |
| T6 | Authenticated admin allowed op | `authenticated`, `sub=admin1` | `UPDATE profiles SET rol='instructor' WHERE id=u1` | 0 rows unless admin RLS added | Admin RLS + Trigger | Admin scope |
| T7 | Service-role JWT updates protected | `service_role`, `sub=NULL` | `UPDATE profiles SET xp=100 WHERE id=u1` | Allowed (`00000`), updated | Trigger bypass | Service-role trust |
| T8 | Anonymous request | `anon`, `sub=NULL` | `UPDATE profiles SET rol='admin' WHERE id=u1` | Rejected (`42501` / 0 rows), unchanged | RLS + Trigger | Anonymous isolation |
| T9 | Direct admin migration session | `postgres`, no JWT | `UPDATE profiles SET rol='admin' WHERE id=u1` | Allowed (`00000`), updated | Trigger bypass | Migration continuity |
| T10 | Malformed / missing JWT | `anon`, `sub=NULL` | `UPDATE profiles SET rol='admin' WHERE id=u1` | Rejected (`42501` / 0 rows), unchanged | Fail-closed | JWT integrity |

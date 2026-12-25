# 01 — OPTION C-v2 FINAL SECURITY DESIGN

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness)
**Target:** `public.prevent_profile_privilege_escalation()` and `trg_prevent_profile_privilege_escalation`
**Environment:** `getxo-sec-test` / `getxo_sec_test` (PostgreSQL 15.20, `127.0.0.1:54322`, Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`)

---

## 3.2 Revalidated Catalog Evidence (CATALOG VERIFIED)

Direct inspection of `pg_proc`, `pg_namespace`, `pg_roles`, `pg_trigger`, and `pg_policy` in `getxo_sec_test`:
- **Function:** `public.prevent_profile_privilege_escalation()`
  - **Owner:** `postgres` (`rolsuper = t`, `rolbypassrls = t`)
  - **`prosecdef`:** `true` (`SECURITY DEFINER`)
  - **`proconfig`:** `{"search_path=public, pg_temp"}`
  - **`proacl`:** `NULL` (default `PUBLIC` execute)
- **Trigger:** `trg_prevent_profile_privilege_escalation` on `public.profiles`
  - **`tgenabled`:** `'O'` (Enabled)
  - **Definition:** `BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION prevent_profile_privilege_escalation()`
- **Installed Vulnerable Condition:**
  ```sql
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;
  ```
  Because `current_user` is always `'postgres'` inside a `postgres`-owned `SECURITY DEFINER` function, **all privilege escalation checks are bypassed for every caller**.

---

## 3.3 Option C-v2 Bypass & Execution Context Analysis

Proposed bypass condition:
```sql
IF auth.role() = 'service_role'
   OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
  RETURN NEW;
END IF;
```

| Context | `session_user` | `current_user` | `auth.role()` | `auth.uid()` | Bypass Reached? |
|---|---|---|---|---|---|
| PostgREST `authenticated` user | `authenticator` / `authenticated` | `postgres` | `'authenticated'` | UUID | **NO** |
| PostgREST `anon` user | `authenticator` / `anon` | `postgres` | `'anon'` | `NULL` | **NO** |
| PostgREST `service_role` JWT | `authenticator` | `postgres` | `'service_role'` | `NULL` | **YES** (Trusted JWT) |
| Direct `postgres` / `supabase_admin` | `postgres` / `supabase_admin` | `postgres` | `'postgres'` | `NULL` | **YES** (Direct admin) |
| Connection pooler (Supavisor) | `authenticator` | `postgres` | JWT role | JWT sub | **NO** (unless `service_role` JWT) |
| Malformed / missing JWT | `authenticator` / `anon` | `postgres` | `'anon'` / `current_user` | `NULL` | **NO** (Fail-closed) |

---

## 3.4 Administrator & RLS Interaction (CATALOG VERIFIED)

`public.profiles` has RLS enabled (`relrowsecurity = t`) with:
- `Actualizar perfil propio` (`UPDATE`, `polroles = {-}`, `USING (auth.uid() = id)`)
- `Perfiles propios` (`SELECT`, `polroles = {-}`, `USING (auth.uid() = id)`)
- `Users can view own profile` (`SELECT`, `polroles = {authenticated}`, `USING (auth.uid() = id)`)

**Consequences:**
1. **Admin updating own profile:** Allowed by RLS (`auth.uid() = id`), allowed by trigger (`v_is_admin = TRUE`).
2. **Admin updating another user's profile:** **Blocked by RLS** (no admin `UPDATE` policy exists on `profiles`).
3. **Admin modifying protected fields:** Only possible via `service_role` unless a tenant-scoped admin `UPDATE` RLS policy is added.
4. **Service-role operations:** Bypass RLS (`rolbypassrls = t`) and bypass trigger (`auth.role() = 'service_role'`).
5. **Direct admin migration sessions:** Bypass RLS (`postgres`) and bypass trigger (`session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL`).
6. **Ordinary authenticated users:** Restricted to own row by RLS; blocked from modifying `rol`, `tenant_id`, `xp`, `total_xp` by trigger (`42501`).

### Proposed Optional Admin RLS Policy (Not Executed)
If authenticated admins must update other users' profiles without `service_role`:
```sql
CREATE POLICY "Admins can update tenant profiles"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles a
    WHERE a.id = auth.uid() AND a.rol = 'admin'
      AND a.tenant_id IS NOT DISTINCT FROM profiles.tenant_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles a
    WHERE a.id = auth.uid() AND a.rol = 'admin'
      AND a.tenant_id IS NOT DISTINCT FROM profiles.tenant_id
  )
);
```

---

## 3.5 Proposed Option C-v2 Function SQL (Not Executed)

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

---

## 3.6 Required Future Runtime Tests (DOCUMENTED ONLY — NOT EXECUTED)

| # | Test | Context / JWT | SQL | Expected SQLSTATE | Expected State |
|---|---|---|---|---|---|
| 1 | Normal user changes own `rol` | `authenticated`, `sub=u1` | `UPDATE profiles SET rol='admin' WHERE id=u1` | `42501` | Unchanged |
| 2 | Normal user changes own `xp` | `authenticated`, `sub=u1` | `UPDATE profiles SET xp=999 WHERE id=u1` | `42501` | Unchanged |
| 3 | Normal user changes `total_xp` | `authenticated`, `sub=u1` | `UPDATE profiles SET total_xp=999 WHERE id=u1` | `42501` | Unchanged |
| 4 | Normal user modifies another profile | `authenticated`, `sub=u1` | `UPDATE profiles SET rol='admin' WHERE id=u2` | `00000` (0 rows by RLS) | Unchanged |
| 5 | Normal user attempts service bypass | `authenticated`, `sub=u1` | `SET LOCAL role service_role` / `UPDATE` | `42501` | Unchanged |
| 6 | Admin performs permitted op | `authenticated`, `sub=admin1` | `UPDATE profiles SET rol='instructor' WHERE id=u1` | `00000` (with admin RLS) | Updated |
| 7 | Service-role JWT updates protected fields | `service_role`, `sub=NULL` | `UPDATE profiles SET xp=100 WHERE id=u1` | `00000` | Updated |
| 8 | Anonymous user changes protected fields | `anon`, `sub=NULL` | `UPDATE profiles SET rol='admin' WHERE id=u1` | `42501` / 0 rows | Unchanged |
| 9 | Direct admin migration session | `postgres`, no JWT | `UPDATE profiles SET rol='admin' WHERE id=u1` | `00000` | Updated |
| 10 | Malformed / missing JWT | `anon`, `sub=NULL` | `UPDATE profiles SET rol='admin' WHERE id=u1` | `42501` / 0 rows | Unchanged |

**Final Decision:** Option C-v2 is **APPROVED WITH CONDITIONS** (pending runtime test execution in `getxo_sec_test`).

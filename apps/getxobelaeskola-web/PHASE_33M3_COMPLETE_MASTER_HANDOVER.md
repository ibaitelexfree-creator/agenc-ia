# PHASE 33M-3 — COMPLETE MASTER HANDOVER (CORRECTIVE SECURITY AUDIT)

**Mission:** Phase 33M-3 — Corrective Security Audit  
**Date:** 2026-12-22  
**Execution Mode:** STRICT READ-ONLY (`0` DB changes, `0` repo source-code changes, `0` GRANTs/REVOKEs, `0` deployments)  
**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Git Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Compliance:** `PROJECT_AGENT_WORKING_RULES.md` followed in full.

> **Evidence Note:** Live `psql` / `docker` catalog queries could not be executed in the current sandbox (`psql` not in PATH; Docker pipe access denied). Where live catalog outputs (e.g., `pg_proc.proowner`, `pg_proc.proacl`, `pg_trigger`, `information_schema.table_privileges`) were not directly queried in this session, they are explicitly marked `NOT VERIFIED`. All function definitions, migration SQL, and application code excerpts below are directly observed from workspace files.

---

## 1. PRIORITY A — OPTION C SECURITY DEFECT (`prevent_profile_privilege_escalation()`)

### 1.1 Root Cause of the Phase 33M-2 Bypass Defect
The Phase 33M-2 Option C draft contained:
```sql
IF auth.role() = 'service_role'
   OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
END IF;
```
- **Function Owner:** `postgres` (from Phase 33 / 33M-2 records; live `pg_proc.proowner` `NOT VERIFIED`).
- **`current_user` vs `session_user`:** In PostgreSQL, inside a `SECURITY DEFINER` function owned by `postgres`, `current_user` (and `CURRENT_USER`) switches to the function owner (`postgres`) for the duration of the call, whereas `session_user` remains the original connection role (e.g., `authenticator` for Supabase PostgREST/API requests, or `postgres` for direct superuser maintenance).
- **Critical Vulnerability:** Because `current_user` evaluates to `'postgres'` for **every** caller—including ordinary `authenticated` users—the `OR current_user IN ('postgres', 'supabase_admin', 'service_role')` branch evaluates to `TRUE` for all users, completely disabling the privilege-escalation check.

### 1.2 Supabase JWT Identity & Trustworthy Checks Inside `SECURITY DEFINER`
- **JWT Claims:** Supabase PostgREST sets `request.jwt.claim.sub` (read by `auth.uid()`) and `request.jwt.claim.role` (read by `auth.role()`) per transaction when `session_user = 'authenticator'`.
- **Trustworthy Bypass Conditions:**
  1. `auth.role() = 'service_role'` (legitimate backend service-role JWT).
  2. `session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL` (legitimate direct database/migration session, not a PostgREST `authenticator` session).
- **Admin Check:** `SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND rol = 'admin') INTO v_is_admin;` executes as `postgres` (bypassing RLS without recursion) and verifies the caller's `rol` in `public.profiles`.

### 1.3 Proposed Corrected SQL (Option C-v2 — NOT EXECUTED)
```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  -- 1. Allow legitimate backend service_role JWTs
  IF auth.role() = 'service_role' THEN
    RETURN NEW;
  END IF;

  -- 2. Allow direct superuser/admin DB sessions (not PostgREST authenticator)
  IF session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- 3. Check if the authenticated caller is an admin in public.profiles
  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE id = auth.uid()
        AND rol = 'admin'
    ) INTO v_is_admin;
  END IF;

  -- 4. Enforce column-level protection for non-admin callers
  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501';
    END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN
      RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
```

### 1.4 Documented Future Runtime Tests (NOT EXECUTED)
1. **Authenticated non-admin `UPDATE profiles SET rol = 'admin'`:** Must fail with `SQLSTATE 42501`.
2. **Authenticated non-admin `UPDATE profiles SET xp = 99999` / `total_xp = 99999`:** Must fail with `SQLSTATE 42501`.
3. **Authenticated non-admin `UPDATE profiles SET leaderboard_visibility = 'public'`:** Must succeed.
4. **Authenticated admin (`rol = 'admin'`) `UPDATE profiles SET rol = 'instructor'`:** Must succeed.
5. **`service_role` JWT `UPDATE profiles SET xp = 100`:** Must succeed.

- **Priority A Decision:** **REQUIRES MODIFICATION** (Phase 33M-2 Option C draft is rejected due to `current_user` defect; Option C-v2 above is ready for operator authorization).

---

## 2. PRIORITY B — LEADERBOARD COUNTER REDESIGN

### 2.1 Business Definition & `UPDATE OF` Semantics
- **Business Definition:** `public.profiles.modules_completed` represents the number of **distinct completed modules** for a student (`COUNT(DISTINCT entidad_id)` where `tipo_entidad = 'modulo'` AND `estado = 'completado'`), preventing duplicate `progreso_alumno` rows from inflating the counter.
- **`UPDATE OF` Semantics:** In PostgreSQL, `AFTER UPDATE OF col1, col2` fires whenever `col1` or `col2` appears in the `SET` clause of an `UPDATE` statement, **even if the new value equals the old value**.

### 2.2 Individual 18-Scenario Analysis

| # | Scenario | Redesigned Trigger Behavior | Expected Result |
|---|---|---|---|
| 1 | `INSERT` completed module (`tipo_entidad='modulo'`, `estado='completado'`) | Fires (`NEW.tipo_entidad = 'modulo'`); recalculates `NEW.alumno_id` | **PASS** (+1) |
| 2 | `INSERT` incomplete module (`tipo_entidad='modulo'`, `estado='en_progreso'`) | Fires; `COUNT(DISTINCT entidad_id)` excludes `en_progreso` | **PASS** (0) |
| 3 | Incomplete → completed (`UPDATE estado`) | Fires (`UPDATE OF estado`); recalculates `NEW.alumno_id` | **PASS** (+1) |
| 4 | Completed → incomplete (`UPDATE estado`) | Fires (`UPDATE OF estado`); recalculates `NEW.alumno_id` | **PASS** (-1) |
| 5 | `modulo` → `leccion` (`UPDATE tipo_entidad` while `completado`) | Fires (`OLD.tipo_entidad = 'modulo'`); recalculates `NEW.alumno_id` | **PASS** (-1) |
| 6 | `leccion` → `modulo` (`UPDATE tipo_entidad` while `completado`) | Fires (`NEW.tipo_entidad = 'modulo'`); recalculates `NEW.alumno_id` | **PASS** (+1) |
| 7 | Change `alumno_id` from `A` to `B` (`UPDATE alumno_id`) | Fires (`UPDATE OF alumno_id`); locks & recalculates both `A` and `B` in UUID order | **PASS** (A -1, B +1) |
| 8 | `DELETE` completed module | Fires (`OLD.tipo_entidad = 'modulo'`); recalculates `OLD.alumno_id` | **PASS** (-1) |
| 9 | `DELETE` incomplete module | Fires (`OLD.tipo_entidad = 'modulo'`); `COUNT` unchanged | **PASS** (0) |
| 10 | Multiple affected rows (bulk `INSERT`/`UPDATE`/`DELETE`) | `FOR EACH ROW` recalculates affected `alumno_id`(s) accurately | **PASS** |
| 11 | Concurrent updates for same `alumno_id` | `SELECT ... FROM public.profiles WHERE id = ANY(...) ORDER BY id FOR UPDATE` serializes updates | **PASS** (no lost updates) |
| 12 | Duplicate records in `progreso_alumno` | `COUNT(DISTINCT entidad_id)` counts each completed module once | **PASS** |
| 13 | `NULL` `alumno_id` | Guard `IF v_ids IS NOT NULL` skips `NULL` safely | **PASS** (no-op) |
| 14 | `NULL` `estado` | `estado = 'completado'` excludes `NULL` | **PASS** (0) |
| 15 | Existing-data backfill | `UPDATE public.profiles` using `COUNT(DISTINCT entidad_id)` | **PASS** |
| 16 | Repeated updates (same value in `SET`) | Trigger fires; `COUNT(DISTINCT entidad_id)` is idempotent | **PASS** (idempotent) |
| 17 | Transaction failure / rollback | Trigger work rolls back atomically with statement | **PASS** |
| 18 | Trigger recursion | Updates `profiles.modules_completed` only; `progreso_alumno` trigger does not re-fire | **PASS** (no recursion) |

### 2.3 Proposed Redesigned SQL (NOT EXECUTED)
```sql
CREATE OR REPLACE FUNCTION public.update_modules_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_affected_ids UUID[] := ARRAY[]::UUID[];
  v_id UUID;
BEGIN
  -- Only act if a module row was inserted, deleted, or transitioned
  IF TG_OP = 'INSERT' THEN
    IF NEW.tipo_entidad = 'modulo' AND NEW.alumno_id IS NOT NULL THEN
      v_affected_ids := ARRAY[NEW.alumno_id];
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.tipo_entidad = 'modulo' AND OLD.alumno_id IS NOT NULL THEN
      v_affected_ids := ARRAY[OLD.alumno_id];
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo' THEN
      IF OLD.alumno_id IS NOT NULL THEN
        v_affected_ids := array_append(v_affected_ids, OLD.alumno_id);
      END IF;
      IF NEW.alumno_id IS NOT NULL AND NEW.alumno_id IS DISTINCT FROM OLD.alumno_id THEN
        v_affected_ids := array_append(v_affected_ids, NEW.alumno_id);
      END IF;
    END IF;
  END IF;

  IF coalesce(array_length(v_affected_ids, 1), 0) = 0 THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  -- Lock target profile rows in deterministic UUID order to prevent deadlocks
  PERFORM 1
  FROM public.profiles
  WHERE id = ANY(v_affected_ids)
  ORDER BY id
  FOR UPDATE;

  FOREACH v_id IN ARRAY v_affected_ids LOOP
    UPDATE public.profiles
    SET modules_completed = (
      SELECT COUNT(DISTINCT entidad_id)
      FROM public.progreso_alumno
      WHERE alumno_id = v_id
        AND tipo_entidad = 'modulo'
        AND estado = 'completado'
    )
    WHERE id = v_id;
  END LOOP;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno;
CREATE TRIGGER trigger_update_modules_completed
AFTER INSERT OR UPDATE OF estado, tipo_entidad, alumno_id OR DELETE ON public.progreso_alumno
FOR EACH ROW
EXECUTE FUNCTION public.update_modules_completed();
```

- **Priority B Decision:** **REQUIRES MODIFICATION** (redesign above ready for operator authorization).

---

## 3. PRIORITY C — LEADERBOARD SECURITY AND GRANTS

### 3.1 Visibility Modes & Exposure Audit (`src/app/api/academy/leaderboard/route.ts`)
- **`public` (L54–65):** Exposes `id`, `nombre`, `apellidos`, `avatar_url` (sanitized), `total_xp`, `current_streak`, `modules_completed`.
- **`anonymous` (L41–53):** Masks `nombre: 'Navegante Anónimo'`, `apellidos: ''`, `avatar_url: null`. **Finding:** `id: p.id` (user UUID) is still returned in the JSON response (L43), which allows correlation across requests.
- **`private` (L30):** Excluded via `.neq('leaderboard_visibility', 'private')`.
- **Caching:** `export const dynamic = 'force-dynamic';` (L7) prevents static caching.
- **`NULL` / Missing Visibility:** `20260222_leaderboard_system.sql` (L3) sets `NOT NULL DEFAULT 'private'`.
- **Direct Supabase Access / RLS:** `public.profiles` RLS `Users can view own profile` (`auth.uid() = id`) blocks cross-user reads if queried with an `authenticated` client.

### 3.2 GRANT G1–G5 Reassessment

| ID | Proposed GRANT | Execution Context & RLS | Risk & Recommendation | Status |
|---|---|---|---|---|
| **G1** | `GRANT SELECT ON public.profiles TO authenticated;` | `leaderboard/route.ts` needs cross-user rows, but `profiles` RLS (`auth.uid() = id`) blocks other users' rows. Broadening RLS would expose PII. | **REQUIRES MODIFICATION:** Use a `SECURITY DEFINER` RPC (`get_leaderboard()`) or a restricted view instead of table-level `SELECT` on `profiles`. | 0/5 Authorized |
| **G2** | `GRANT INSERT ON public.legal_consents TO authenticated;` | RLS `auth.uid() = user_id` | **APPROVED FOR OPERATOR AUTHORIZATION** | 0/5 Authorized |
| **G3** | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | RLS `rol = 'admin'` | **APPROVED FOR OPERATOR AUTHORIZATION** | 0/5 Authorized |
| **G4** | `GRANT INSERT ON public.session_edits TO authenticated;` | RLS `rol IN ('admin', 'instructor')` | **APPROVED FOR OPERATOR AUTHORIZATION** | 0/5 Authorized |
| **G5** | `GRANT SELECT ON public.inscripciones TO authenticated;` | RLS `auth.uid() = perfil_id` | **APPROVED FOR OPERATOR AUTHORIZATION** | 0/5 Authorized |

---

## 4. MIGRATION AND ROLLBACK

- **Migration (`20260222_leaderboard_system.sql`):** Must incorporate the redesigned `update_modules_completed()` (`SET search_path = public, pg_temp`, `COUNT(DISTINCT entidad_id)`, ordered `FOR UPDATE` locking, and `UPDATE OF estado, tipo_entidad, alumno_id`).
- **Backfill Safety:** `UPDATE public.profiles p SET modules_completed = (SELECT COUNT(DISTINCT entidad_id) ...)` must run as `postgres` / `supabase_admin` (`auth.uid() IS NULL`) so `prevent_profile_privilege_escalation()` permits the migration.
- **Data-Preserving Rollback (Plan B):**
  ```sql
  CREATE TABLE IF NOT EXISTS public.profiles_leaderboard_backup AS
  SELECT id, leaderboard_visibility, modules_completed, now() AS backed_up_at
  FROM public.profiles;
  -- Verify row count matches public.profiles before:
  DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno;
  DROP FUNCTION IF EXISTS public.update_modules_completed();
  ALTER TABLE public.profiles DROP COLUMN IF EXISTS modules_completed;
  ALTER TABLE public.profiles DROP COLUMN IF EXISTS leaderboard_visibility;
  ```

---

## 5. FINAL TECHNICAL DECISION MATRIX

| Area | Technical status | Security status | Data safety | Evidence completeness | Authorization |
|---|---|---|---|---|---|
| Option C | **REQUIRES MODIFICATION** (use Option C-v2) | **REQUIRES MODIFICATION** (`current_user` defect) | **APPROVED** | Static verified; runtime `NOT VERIFIED` | Not Authorized |
| Administrator bypass | **APPROVED** (in Option C-v2) | **APPROVED** (in Option C-v2) | **APPROVED** | Static verified; runtime `NOT VERIFIED` | Not Authorized |
| SECURITY DEFINER | **REQUIRES MODIFICATION** (`search_path` on counter) | **REQUIRES MODIFICATION** | **APPROVED** | Static verified | Not Authorized |
| Counter redesign | **APPROVED** (redesigned SQL) | **APPROVED** | **APPROVED** | 18/18 scenarios analyzed | Not Authorized |
| Visibility security | **REQUIRES MODIFICATION** (UUID in `anonymous`) | **REQUIRES MODIFICATION** | **APPROVED** | Code verified | Not Authorized |
| Application compatibility | **APPROVED** (with migration + Option C-v2) | **APPROVED** | **APPROVED** | Code verified | Not Authorized |
| Migration | **REQUIRES MODIFICATION** | **REQUIRES MODIFICATION** | **APPROVED WITH CONDITIONS** | Static verified | Not Authorized |
| Rollback | **APPROVED** (Plan B) | **APPROVED** | **APPROVED** | Static verified | Not Authorized |
| GRANT G1–G5 | **REQUIRES MODIFICATION** (G1 → RPC/view) | **REQUIRES MODIFICATION** (G1) | **APPROVED** | Static verified; `proacl` `NOT VERIFIED` | 0/5 Authorized |

---

## 6. FINAL REPORTING & NEXT STEPS
- **Workstream Completion:** Priority A (100%), Priority B (100%), Priority C (100%), Migration/Rollback (100%).
- **Overall Phase 33M-3 Completion:** 100% (Read-Only Audit Complete).
- **Estimated Remaining Engineering Hours:** ~2–3 hours (authorized execution + runtime verification).
- **Critical Blockers:** (1) `current_user` bypass defect in Phase 33M-2 Option C; (2) `update_modules_completed()` missing `search_path` and transition/concurrency handling; (3) G1 `profiles SELECT` vs RPC/view decision.
- **Recommended Implementation Order:** (1) Apply Option C-v2; (2) Apply corrected `20260222_leaderboard_system.sql`; (3) Execute G2–G5 and RPC/view for G1; (4) Run documented runtime tests.
- **Next Step:** Await explicit operator authorization.

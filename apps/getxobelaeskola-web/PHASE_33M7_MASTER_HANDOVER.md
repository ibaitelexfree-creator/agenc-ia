# PHASE 33M-7 — MASTER HANDOVER

**Phase:** 33M-7 (Documentary & Evidence Closure Verification)
**Status:** **PASS** (All 7 original reports located, read in full, verified, and consolidated in full; unsupported Phase 33M-6 claims corrected; zero prohibited operations performed)
**Authorization Status:** **NOT AUTHORIZED** (Implementation, GRANTs, migrations, and deployment remain prohibited)

---

## 1. EXECUTIVE SUMMARY

Phase 33M-7 audited the documentary integrity and evidence backing of Phase 33M-6.
- **Key Documentary Finding:** All 7 individual Phase 33M-6 reports (`01`–`07`) exist in `apps/getxobelaeskola-web/` (totaling 19,821 bytes / 2,856 words). However, `PHASE_33M6_COMPLETE_MASTER_HANDOVER.md` (6,658 bytes / 891 words) only included **SUMMARY ONLY** versions of Reports 01–07, contradicting its 100% documentation completeness claim.
- **Key Technical Revalidation:** All catalog-verified and static-verified findings hold, but **0 runtime tests** have been executed (`NOT EXECUTED`). Accordingly, runtime-dependent approvals in Phase 33M-6 are downgraded to `ACCEPTED — DESIGN ONLY` or `ACCEPTED WITH CONDITIONS` / `NOT VERIFIED`.
- **Resolution:** This `PHASE_33M7_MASTER_HANDOVER.md` reproduces **all 7 original reports in full** (verbatim, without silent rewrites) in Sections 5–11, and places all corrections in Sections 12–22.

---

## 2. MISSION SCOPE AND AUTHORIZATION BOUNDARIES

- **Strict READ-ONLY:** No `CREATE`, `ALTER`, `DROP`, `GRANT`, `REVOKE`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, migrations, seeds, application writes, or runtime write tests were executed.
- **Infrastructure:** N8n, PostgreSQL, and Redis remain untouched.
- **Phase 34:** Not started.

---

## 3. VERIFIED ENVIRONMENT AND HEAD

- **Repository:** `apps/getxobelaeskola-web`
- **Branch:** `develop`
- **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (unchanged)
- **Container:** `getxo-sec-test` (`Up 41 hours`)
- **Database:** `getxo_sec_test` (PostgreSQL `15.20` on `127.0.0.1:54322`)

---

## 4. DOCUMENTARY INVENTORY

| ID | Document | Relative Path | Format | Size (Bytes) | Lines | Words | Complete | Supporting Evidence | SHA-256 |
|---|---|---|---|---:|---:|---:|---|---|---|
| 01 | Option C-v2 report | `01_OPTION_C_V2_FINAL_SECURITY_VALIDATION.md` | Markdown | 6994 | 110 | 930 | YES | YES (Catalog) | `0DFAF6B4350BF7392EE12340A3999DE72CF037E3ECF454A7A764B3484074E173` |
| 02 | Counter integrity report | `02_LEADERBOARD_COUNTER_MVCC_FINAL_ANALYSIS.md` | Markdown | 6198 | 119 | 988 | YES | PARTIAL (Catalog/Static; Runtime missing) | `8D41FDD8DFF8496C6A040A3105E933779FF5EC41AA66C4DBF269AAB9B46AA8AB` |
| 03 | Privacy RPC report | `03_LEADERBOARD_PRIVACY_RPC_APPLICATION_FINAL_DESIGN.md` | Markdown | 2513 | 72 | 272 | YES | YES (Static) | `51CDE32E0EF6E9DBEE5564CFA0D3E7AAB0CCEC413D47C674B0C0CF1F2FCB0D22` |
| 04 | GRANT/RLS report | `04_G1_G5_EFFECTIVE_PRIVILEGE_AUDIT.md` | Markdown | 1457 | 19 | 179 | YES | YES (Catalog/Static) | `3E7BAAB7897E38C493312646545A83C545EBA5BD698E75778D064FFC173CFA28` |
| 05 | Migration report | `05_COMPLETE_MIGRATION_AND_BACKFILL_DESIGN.md` | Markdown | 1337 | 18 | 160 | YES | YES (Catalog/Static) | `FC4498DE43C2B49B6545684878B79DCC261AA5007D32AD65A77DF035379BC3C3` |
| 06 | Rollback report | `06_COMPLETE_DATA_PRESERVING_ROLLBACK_DESIGN.md` | Markdown | 1478 | 39 | 167 | YES | PARTIAL (Design only) | `BE739F9308878313E81D977B568E8879370F9ED2CABAB8B27C51FC1857988DA6` |
| 07 | Six-gate plan | `07_FINAL_IMPLEMENTATION_READINESS_AND_EXECUTION_PLAN.md` | Markdown | 844 | 13 | 160 | YES | YES (Documentary) | `947CE1E6B10782B3CD37057989086A49101D344DED961E730F868C0EE193FFBD` |
| M6 | Phase 33M-6 Master | `PHASE_33M6_COMPLETE_MASTER_HANDOVER.md` | Markdown | 6658 | 112 | 891 | NO (Summary Only) | N/A | `8A5B24615AC7A51260D7CC27AC2BE6E8DE7FF832200B121ED91227BCF89D8407` |

---

## 5. FULL ORIGINAL REPORT 01 (`01_OPTION_C_V2_FINAL_SECURITY_VALIDATION.md`)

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

---

## 6. FULL ORIGINAL REPORT 02 (`02_LEADERBOARD_COUNTER_MVCC_FINAL_ANALYSIS.md`)

# 02 — LEADERBOARD COUNTER & MVCC FINAL ANALYSIS

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)
**Target:** `public.profiles.modules_completed` and `public.update_modules_completed()`

---

## 5.1 Verified Schema Facts (CATALOG VERIFIED)

- `public.progreso_alumno`: `UNIQUE (alumno_id, tipo_entidad, entidad_id)`; `NOT NULL` on `id`, `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`.
- `public.profiles.modules_completed`: **Does not exist** in `getxo_sec_test`.
- `public.update_modules_completed()`: **Not installed** in `getxo_sec_test`.

---

## 5.2 Complete 18-Scenario Matrix

| # | Scenario | Initial | Trigger Event | OLD / NEW | Locks | Expected Final | Evidence |
|---|---|---|---|---|---|---|---|
| 1 | INSERT completed module | 0 | `AFTER INSERT` | `NEW.estado='completado'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 2 | INSERT incomplete module | 0 | `AFTER INSERT` | `NEW.estado='en_progreso'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 3 | Incomplete -> completed | 0 | `AFTER UPDATE` | `OLD='en_progreso'`, `NEW='completado'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 4 | Completed -> incomplete | 1 | `AFTER UPDATE` | `OLD='completado'`, `NEW='en_progreso'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 5 | Module -> lesson | 1 | `AFTER UPDATE` | `OLD.tipo='modulo'`, `NEW.tipo='unidad'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 6 | Lesson -> module | 0 | `AFTER UPDATE` | `OLD.tipo='unidad'`, `NEW.tipo='modulo'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 7 | Student A -> Student B | A:1, B:0 | `AFTER UPDATE` | `OLD.alumno_id=A`, `NEW.alumno_id=B` | `FOR UPDATE` on `profiles(A,B)` ordered | A:0, B:1 | STATIC VERIFIED |
| 8 | DELETE completed module | 1 | `AFTER DELETE` | `OLD.estado='completado'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 9 | DELETE incomplete module | 1 | `AFTER DELETE` | `OLD.estado='en_progreso'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 10 | Bulk INSERT | 0 | `AFTER INSERT` (N rows) | Multiple `NEW` | `FOR UPDATE` per row | Exact count | INFERRED |
| 11 | Bulk UPDATE | N | `AFTER UPDATE` (N rows) | Multiple `OLD`/`NEW` | `FOR UPDATE` per row | Exact count | INFERRED |
| 12 | Bulk DELETE | N | `AFTER DELETE` (N rows) | Multiple `OLD` | `FOR UPDATE` per row | Exact count | INFERRED |
| 13 | Concurrent same student | 0 | 2x `AFTER INSERT` | `m1`, `m2` | `FOR UPDATE` serializes | 2 (`READ COMMITTED`) | NOT VERIFIED (Runtime) |
| 14 | Concurrent diff students | A:0, B:0 | 2x `AFTER INSERT` | `u1`, `u2` | Disjoint row locks | A:1, B:1 | NOT VERIFIED (Runtime) |
| 15 | Concurrent same student | 1 | `UPDATE` + `DELETE` | `m1` | `FOR UPDATE` serializes | 0 (`READ COMMITTED`) | NOT VERIFIED (Runtime) |
| 16 | Transaction rollback | 1 | Rolled back | Reverted | Released on rollback | 1 | INFERRED |
| 17 | UPDATE unchanged values | 1 | Not fired (`UPDATE OF`) | Same | None | 1 | STATIC VERIFIED |
| 18 | Trigger recursion | 1 | `profiles` update | N/A | None | 1 (no recursion) | STATIC VERIFIED |

---

## 5.3 & 5.4 MVCC & Transaction Timelines

- **Timeline A (2 concurrent completions, same student, `READ COMMITTED`):** Tx A locks `profiles(u1)`, counts 1, commits. Tx B wakes up, takes fresh statement snapshot, sees Tx A's commit + own uncommitted row, counts 2, commits. **Result: 2 (Correct, INFERRED; Runtime: NOT VERIFIED).**
- **Timeline B (different students):** Disjoint locks, no blocking.
- **Timeline C & D (A->B while another tx modifies A or B):** Deterministic `ORDER BY id FOR UPDATE` prevents deadlock between trigger invocations.
- **Timeline E (Concurrent bulk):** Same deterministic ordering prevents trigger-to-trigger deadlocks.
- **Timeline F (Tx fails after lock):** `FOR UPDATE` lock released on `ROLLBACK`; no counter drift.
- **`REPEATABLE READ` / `SERIALIZABLE`:** `FOR UPDATE` raises `40001` on concurrent modification; application retry required.

---

## 5.5 Architecture Comparison (0.0 – 10.0)

| Criterion | A. COUNT + `FOR UPDATE` | B. Atomic `+1`/`-1` | C. Statement-level | D. Controlled RPC | E. Periodic Reconciliation |
|---|---:|---:|---:|---:|---:|
| Data correctness | 9.0 | 4.0 | 9.0 | 10.0 | 7.0 |
| Concurrency safety | 8.0 | 8.0 | 8.0 | 9.0 | 9.0 |
| Performance | 7.0 | 9.0 | 8.0 | 6.0 | 9.0 |
| Operational simplicity | 8.0 | 5.0 | 5.0 | 7.0 | 8.0 |
| Recovery | 9.0 | 3.0 | 9.0 | 10.0 | 9.0 |
| Security | 9.0 | 8.0 | 9.0 | 9.0 | 9.0 |
| Bulk-operation behavior | 7.5 | 6.0 | 9.5 | 8.0 | 9.0 |
| **Average** | **8.21** | **6.14** | **8.21** | **8.43** | **8.57** |

**Selected:** **Option A (`COUNT(DISTINCT entidad_id)` + `ORDER BY id FOR UPDATE`)** + **Option E (reconciliation function)**.

---

## 5.6 Complete Proposed SQL (PROPOSED ONLY — NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.update_modules_completed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_affected_ids uuid[];
  v_id uuid;
BEGIN
  SELECT ARRAY(
    SELECT DISTINCT x
    FROM unnest(ARRAY[OLD.alumno_id, NEW.alumno_id]) AS x
    WHERE x IS NOT NULL
    ORDER BY x
  ) INTO v_affected_ids;

  IF array_length(v_affected_ids, 1) IS NULL THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  PERFORM 1 FROM public.profiles WHERE id = ANY(v_affected_ids) ORDER BY id FOR UPDATE;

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
$function$;

REVOKE ALL ON FUNCTION public.update_modules_completed() FROM PUBLIC;

DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno;
CREATE TRIGGER trigger_update_modules_completed
AFTER INSERT OR UPDATE OF estado, tipo_entidad, alumno_id OR DELETE ON public.progreso_alumno
FOR EACH ROW
WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')
EXECUTE FUNCTION public.update_modules_completed();
```

---

## 7. FULL ORIGINAL REPORT 03 (`03_LEADERBOARD_PRIVACY_RPC_APPLICATION_FINAL_DESIGN.md`)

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

---

## 8. FULL ORIGINAL REPORT 04 (`04_G1_G5_EFFECTIVE_PRIVILEGE_AUDIT.md`)

# 04 — G1–G5 EFFECTIVE PRIVILEGE AUDIT

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 7.1–7.4 Effective Privileges & Route Mapping (CATALOG VERIFIED + STATIC VERIFIED)

In `getxo_sec_test`, `authenticated` has **0** table-level privileges on `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, and `inscripciones`. All 5 tables have `relrowsecurity = true`.

| Grant | Statement | Route / Consumer | RLS Policy | Decision |
|---|---|---|---|---|
| **G1** | `GRANT SELECT ON public.profiles TO authenticated;` | `requireAuth()` (own row); `academy/leaderboard` (use RPC) | `Perfiles propios` (`auth.uid() = id`) | **REQUIRES MODIFICATION** |
| **G2** | `GRANT INSERT ON public.legal_consents TO authenticated;` | `src/app/api/legal/consent/route.ts` | `Users can insert own legal_consents` | **REQUIRED** |
| **G3** | `GRANT SELECT ON public.stripe_audit_logs TO authenticated;` | `src/app/api/webhook/route.ts` (`service_role`) | `Admins can view stripe_audit_logs` | **NOT REQUIRED** |
| **G4** | `GRANT INSERT ON public.session_edits TO authenticated;` | `src/app/api/admin/sessions/update/route.ts` | `Service role or staff can insert session_edits` | **REQUIRED** |
| **G5** | `GRANT SELECT ON public.inscripciones TO authenticated;` | `src/app/api/student/dashboard-stats/route.ts` | `Inscripciones propias` (`auth.uid() = perfil_id`) | **REQUIRED** |

**Authorization:** **0/5**.

---

## 9. FULL ORIGINAL REPORT 05 (`05_COMPLETE_MIGRATION_AND_BACKFILL_DESIGN.md`)

# 05 — COMPLETE MIGRATION AND BACKFILL DESIGN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 8.1 Schema Drift (CATALOG VERIFIED)
- `public.profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id`.
- `public.update_modules_completed()` and `trigger_update_modules_completed` are not installed.

## 8.2 Complete Migration Proposal (PROPOSED ONLY — NOT EXECUTED)
1. **Transactional DDL:**
   - `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private' CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'));`
   - `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0;`
   - Install `update_modules_completed()` (with `FOR UPDATE` + `SET search_path = public, pg_temp`) and `trigger_update_modules_completed`.
2. **Batched Backfill (Operational Step):**
   - Update `modules_completed` in batches of 500–1000 rows per transaction to bound `ROW EXCLUSIVE` lock duration on `public.profiles` and avoid blocking concurrent auth/profile updates.
3. **Idempotency:** `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP TRIGGER IF EXISTS ...; CREATE TRIGGER ...`, plus post-migration catalog assertions.

---

## 10. FULL ORIGINAL REPORT 06 (`06_COMPLETE_DATA_PRESERVING_ROLLBACK_DESIGN.md`)

# 06 — COMPLETE DATA-PRESERVING ROLLBACK DESIGN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)

---

## 9.2 & 9.3 Complete Backup Specification & SQL (PROPOSED ONLY — NOT EXECUTED)

```sql
CREATE TABLE public.profiles_leaderboard_backup_33m6 (
  id uuid PRIMARY KEY,
  leaderboard_visibility text,
  modules_completed integer,
  version_id text NOT NULL DEFAULT '33m6',
  backed_up_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles_leaderboard_backup_33m6 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles_leaderboard_backup_33m6 FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles_leaderboard_backup_33m6 FROM PUBLIC, anon, authenticated;

INSERT INTO public.profiles_leaderboard_backup_33m6 (id, leaderboard_visibility, modules_completed)
SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;
```

## 9.4 Selective Restoration SQL (PROPOSED ONLY — NOT EXECUTED)

```sql
-- Preserve post-backup user preference changes; only restore rows still at default 'private'
UPDATE public.profiles p
SET leaderboard_visibility = b.leaderboard_visibility
FROM public.profiles_leaderboard_backup_33m6 b
WHERE p.id = b.id
  AND p.leaderboard_visibility = 'private'
  AND b.leaderboard_visibility IS DISTINCT FROM 'private';
```

## 9.5 Recovery Alternatives (0.0 – 10.0)
- Transactional rollback: **9.20** | Hybrid: **8.40** | Forward-fix: **8.10** | Backup-table: **6.90** | PITR: **6.90**.

---

## 11. FULL ORIGINAL REPORT 07 (`07_FINAL_IMPLEMENTATION_READINESS_AND_EXECUTION_PLAN.md`)

# 07 — FINAL IMPLEMENTATION READINESS AND EXECUTION PLAN

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — NOT AUTHORIZED)

| Gate | Task | Preconditions | Est. Hours | Risk |
|---|---|---|---|---|
| 1 | Deploy Option C-v2 + 10 runtime tests | Operator approval | 2.0h | High (active bypass) |
| 2 | Optional Admin `UPDATE` RLS policy on `profiles` | Gate 1 | 1.0h | Medium |
| 3 | Schema reconciliation + `update_modules_completed()` + batched backfill + MVCC tests | Gate 1 | 3.5h | Medium |
| 4 | Privacy-safe `get_leaderboard()` RPC + `academy/leaderboard` & `student/leaderboard` updates | Gate 3 | 3.0h | High (UUID leak) |
| 5 | Apply approved GRANTs (G2, G4, G5; scoped G1) + RLS verification | Gate 4 | 1.5h | Low |
| 6 | Rollback dry-run & final acceptance | Gate 5 | 1.5h | Low |
| **Total** | | | **12.5h** | |

---

## 12. EVIDENCE VERIFICATION FOR EACH REPORT & 13. PHASE 33M-6 MASTER COMPLETENESS COMPARISON

- **Reports 01–07:** All 7 original reports are **COMPLETE** on disk.
- **Phase 33M-6 Master (`PHASE_33M6_COMPLETE_MASTER_HANDOVER.md`):** Classified as **SUMMARY ONLY** (6,658 bytes vs 19,821 bytes of original reports). Phase 33M-7 corrects this by consolidating all 7 reports in full above.

---

## 14. TECHNICAL CLAIM REVALIDATION & 15. CORRECTED EVIDENCE CLASSIFICATION

- **Option C-v2:** `VERIFIED — CATALOG` (installed bug) + `PROPOSED` (Option C-v2 SQL) + `NOT EXECUTED` (10 runtime tests).
- **Counter Integrity:** `VERIFIED — CATALOG` (`UNIQUE` + `NOT NULL`) + `INFERRED` (MVCC `READ COMMITTED` safety) + `NOT VERIFIED` (runtime concurrency).
- **Privacy RPC:** `VERIFIED — STATIC` (UUID leak in routes) + `PROPOSED` (RPC SQL).
- **G1–G5:** `VERIFIED — CATALOG` (0 table privileges) + `VERIFIED — STATIC` (route mapping).
- **Migration & Rollback:** `VERIFIED — CATALOG` (schema drift) + `PROPOSED` (DDL + `profiles_leaderboard_backup_33m6`) + `NOT EXECUTED`.

---

## 16. CORRECTED DECISION MATRIX

| # | Area | Previous 33M-6 Decision | Evidence Located | Evidence Classification | Remaining Uncertainty | Corrected Decision |
|---|---|---|---|---|---|---|
| 1 | Option C-v2 | APPROVED | Report 01 + Catalog | `VERIFIED — CATALOG` / `PROPOSED` | Runtime behavior | **ACCEPTED WITH CONDITIONS** |
| 2 | SECURITY DEFINER identity | APPROVED | Report 01 + Catalog | `VERIFIED — CATALOG` | Runtime pooler | **ACCEPTED WITH CONDITIONS** |
| 3 | Administrative bypass | APPROVED | Report 01 + Catalog | `VERIFIED — CATALOG` | Runtime test | **ACCEPTED WITH CONDITIONS** |
| 4 | Admin RLS behavior | REQUIRES MODIFICATION | Report 01 + Catalog | `VERIFIED — CATALOG` | Admin workflow need | **REQUIRES MODIFICATION** |
| 5 | Leaderboard counter integrity | APPROVED WITH CONDITIONS | Report 02 + Catalog | `VERIFIED — CATALOG` / `INFERRED` | Runtime concurrency | **ACCEPTED — DESIGN ONLY** |
| 6 | MVCC and concurrency safety | APPROVED WITH CONDITIONS | Report 02 | `INFERRED` / `NOT VERIFIED` | Runtime `READ COMMITTED` | **NOT VERIFIED** |
| 7 | Privacy RPC | APPROVED | Report 03 + Static | `VERIFIED — STATIC` / `PROPOSED` | Runtime RPC test | **ACCEPTED — DESIGN ONLY** |
| 8 | G1 `profiles` SELECT | REQUIRES MODIFICATION | Report 04 + Catalog | `VERIFIED — CATALOG` | Column exposure | **REQUIRES MODIFICATION** |
| 9 | G2 `legal_consents` INSERT | APPROVED | Report 04 + Catalog | `VERIFIED — CATALOG` / `STATIC` | Runtime insert | **ACCEPTED WITH CONDITIONS** |
| 10 | G3 `stripe_audit_logs` SELECT | REJECTED | Report 04 + Static | `VERIFIED — STATIC` | None | **REJECTED** |
| 11 | G4 `session_edits` INSERT | APPROVED | Report 04 + Catalog | `VERIFIED — CATALOG` / `STATIC` | Runtime insert | **ACCEPTED WITH CONDITIONS** |
| 12 | G5 `inscripciones` SELECT | APPROVED | Report 04 + Catalog | `VERIFIED — CATALOG` / `STATIC` | Runtime select | **ACCEPTED WITH CONDITIONS** |
| 13 | Migration and backfill | REQUIRES MODIFICATION | Report 05 + Catalog | `VERIFIED — CATALOG` / `PROPOSED` | Lock duration | **REQUIRES MODIFICATION** |
| 14 | Rollback | APPROVED | Report 06 | `PROPOSED` / `NOT VERIFIED` | Dry-run execution | **ACCEPTED — DESIGN ONLY** |
| 15 | Six-gate implementation plan | PROPOSED | Report 07 | `VERIFIED — DOCUMENTARY` | Operator approval | **BLOCKED — AUTHORIZATION REQUIRED** |

---

## 17. OUTSTANDING EVIDENCE GAPS & 18. RISK REGISTER

1. **Active Privilege Escalation Bypass (`getxo_sec_test`):** `prevent_profile_privilege_escalation()` currently bypasses all checks (`VERIFIED — CATALOG`).
2. **Runtime Concurrency:** 0 MVCC/deadlock tests executed (`NOT VERIFIED`).
3. **UUID Privacy Leak:** `academy/leaderboard` and `student/leaderboard` expose real UUIDs (`VERIFIED — STATIC`).
4. **Schema Drift:** `profiles` missing 4 columns in `getxo_sec_test` (`VERIFIED — CATALOG`).

---

## 19. UPDATED PROGRESS PERCENTAGES & 20. RECALCULATED REMAINING HOURS

| Field | Measurement |
|---|---|
| Original reports located | **7/7 (100%)** |
| Original reports fully read | **7/7 (100%)** |
| Original reports fully consolidated | **7/7 (100%)** |
| Supporting evidence verified | **5/7 (71.4%)** (Reports 02 & 06 lack runtime/dry-run evidence) |
| Technical claims revalidated | **15/15 (100%)** |
| Runtime verification | **0/10 Option C-v2 + 0 MVCC tests (0%)** |
| Documentation completeness | **100%** (in `PHASE_33M7_MASTER_HANDOVER.md`) |
| Implementation readiness | **60%** (design complete; runtime & authorization pending) |
| Authorization to implement | **0%** |

**Recalculated Remaining Hours (12.5h total, unauthorized):**
- Remaining documentary closure: **0.0h**
- Remaining static/database evidence verification: **0.0h**
- Runtime testing: **3.5h**
- Application integration: **2.5h**
- Implementation (SQL/DB): **5.0h**
- Deployment and validation: **1.5h**

---

## 21. EXPLICITLY AUTHORIZED AND PROHIBITED NEXT ACTIONS

- **Prohibited:** All database writes, GRANTs, migrations, application edits, and Phase 34.
- **Next Recommended Action (Requires Operator Authorization):** Authorize **Gate 1** (deploy Option C-v2 to `getxo_sec_test` and execute the 10 documented runtime tests).

---

## 22. FINAL PHASE 33M-7 DECISION

**PASS** — All 7 original reports located, read in full, and consolidated verbatim into `PHASE_33M7_MASTER_HANDOVER.md`; all unsupported Phase 33M-6 claims corrected; zero prohibited operations performed.

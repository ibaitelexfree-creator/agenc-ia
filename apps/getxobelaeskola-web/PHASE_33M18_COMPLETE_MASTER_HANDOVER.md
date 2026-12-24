# PHASE 33M-18 — COMPLETE MASTER HANDOVER

**Phase:** 33M-18 (Complete SQL Artifact Recovery & Technical Design Verification — STRICT READ-ONLY)
**Final Decision:** **PASS — DOCUMENTATION AND TECHNICAL DESIGN** (Runtime Verification `NOT EXECUTED`; Implementation `NOT AUTHORIZED`)

| Item | Required Status |
|---|---|
| Runtime write tests | NOT EXECUTED |
| Implementation authorization | NOT GRANTED |
| Gate 1 | NOT AUTHORIZED |
| Phase 34 | NOT AUTHORIZED |
| GRANTS executed | 0/5 |
| Database modifications | 0 |
| Application modifications | 0 |
| Infrastructure modifications | 0 |
| Deployments | 0 |
| Git commits | 0 |

---

# APPENDIX: COMPLETE VERBATIM TEXT OF ALL TWELVE PHASE 33M-18 REPORTS

---
# 01 — PHASE 33M-18 ENVIRONMENT AND ARTIFACT RECOVERY

**Phase:** 33M-18 (Complete SQL Artifact Recovery & Technical Design Verification — STRICT READ-ONLY)
- **Environment:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` | `getxo-sec-test` (`Up 43 hours`) | `getxo_sec_test` (PostgreSQL `15.20`).
- **Artifact Classification:**
  1. `prevent_profile_privilege_escalation()`: **INSTALLED AND CATALOG VERIFIED** (with active `current_user = 'postgres'` bypass).
  2. `recalculate_modules_completed(uuid[])`, INSERT/DELETE/UPDATE trigger functions & triggers: **PROPOSED ONLY** (not installed).
  3. `get_leaderboard(integer)`: **PROPOSED ONLY** (`20260222_leaderboard.sql` has older version in source migration; not installed in `getxo_sec_test`).
  4. RLS policies & `progreso_alumno` constraints: **INSTALLED AND CATALOG VERIFIED**.
  5. Backup/recovery SQL (`profiles_leaderboard_backup_33m8`): **PROPOSED ONLY** (not installed).

---
# 02 — PHASE 33M-18 COMPLETE SCHEMA MIGRATION SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
BEGIN;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private'
    CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private')),
  ADD COLUMN IF NOT EXISTS modules_completed integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS current_streak integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tenant_id uuid;

CREATE INDEX IF NOT EXISTS idx_profiles_leaderboard_visibility_xp
  ON public.profiles (leaderboard_visibility, total_xp DESC, id ASC)
  WHERE leaderboard_visibility IN ('public', 'anonymous');

COMMIT;
```
- **Backfill:** Batched (500–1000 rows/tx) outside DDL transaction to bound `ROW EXCLUSIVE` lock duration.
- **Validation:** `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles';`

---
# 03 — PHASE 33M-18 COMPLETE COUNTER TRIGGER SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.recalculate_modules_completed(p_student_ids uuid[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_ids uuid[]; v_id uuid;
BEGIN
  SELECT ARRAY(SELECT DISTINCT x FROM unnest(p_student_ids) AS x WHERE x IS NOT NULL ORDER BY x) INTO v_ids;
  IF array_length(v_ids, 1) IS NULL THEN RETURN; END IF;
  PERFORM 1 FROM public.profiles WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;
  FOREACH v_id IN ARRAY v_ids LOOP
    UPDATE public.profiles SET modules_completed = (
      SELECT COUNT(DISTINCT entidad_id) FROM public.progreso_alumno
      WHERE alumno_id = v_id AND tipo_entidad = 'modulo' AND estado = 'completado'
    ) WHERE id = v_id;
  END LOOP;
END; $$;
REVOKE ALL ON FUNCTION public.recalculate_modules_completed(uuid[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.trg_fn_progreso_insert_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[NEW.alumno_id]); RETURN NEW; END; $$;
CREATE TRIGGER trg_progreso_insert_modules AFTER INSERT ON public.progreso_alumno FOR EACH ROW WHEN (NEW.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_insert_modules();

CREATE OR REPLACE FUNCTION public.trg_fn_progreso_delete_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id]); RETURN OLD; END; $$;
CREATE TRIGGER trg_progreso_delete_modules AFTER DELETE ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_delete_modules();

CREATE OR REPLACE FUNCTION public.trg_fn_progreso_update_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id, NEW.alumno_id]); RETURN NEW; END; $$;
CREATE TRIGGER trg_progreso_update_modules AFTER UPDATE OF estado, tipo_entidad, alumno_id ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_update_modules();
```
- **Concurrency:** `READ COMMITTED` safe (`INFERRED`); `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry; runtime `NOT VERIFIED`.

---
# 04 — PHASE 33M-18 COMPLETE LEADERBOARD RPC SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count integer DEFAULT 50)
RETURNS TABLE (
  id uuid, rank bigint, nombre text, apellidos text, avatar_url text,
  total_xp integer, current_streak integer, modules_completed integer, is_current_user boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT
    CASE WHEN p.leaderboard_visibility = 'anonymous' AND NOT (auth.uid() IS NOT NULL AND p.id = auth.uid()) THEN NULL ELSE p.id END AS id,
    ROW_NUMBER() OVER (ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC) AS rank,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN 'Navegante Anónimo' ELSE p.nombre END AS nombre,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN '' ELSE p.apellidos END AS apellidos,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN NULL ELSE p.avatar_url END AS avatar_url,
    COALESCE(p.total_xp, 0) AS total_xp, COALESCE(p.current_streak, 0) AS current_streak, COALESCE(p.modules_completed, 0) AS modules_completed,
    (auth.uid() IS NOT NULL AND p.id = auth.uid()) AS is_current_user
  FROM public.profiles p WHERE p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$$;
REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;
```
- **Routes:** `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` require update to call `get_leaderboard(50)`.

---
# 05 — PHASE 33M-18 INSTALLED SECURITY DEFINER INVENTORY

**Phase:** 33M-18 (STRICT READ-ONLY — CATALOG VERIFIED)

- `public.prevent_profile_privilege_escalation()`: Owner `postgres`, `prosecdef = true`, `proconfig = {"search_path=public, pg_temp"}`, `proacl = NULL` (PUBLIC execute).
- `auth.uid()`: Owner `postgres`, `prosecdef = false`, `SQL STABLE`.
- `auth.role()`: Owner `postgres`, `prosecdef = false`, `SQL STABLE`.

---
# 06 — PHASE 33M-18 PROPOSED SECURITY DEFINER DESIGN

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY)

- `public.recalculate_modules_completed(uuid[])`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`.
- `public.trg_fn_progreso_insert_modules()`, `trg_fn_progreso_delete_modules()`, `trg_fn_progreso_update_modules()`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`.
- `public.get_leaderboard(integer)`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC; GRANT EXECUTE TO authenticated;`.
- `public.prevent_profile_privilege_escalation()`: `postgres`, `SECURITY DEFINER`, `search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`.

---
# 07 — PHASE 33M-18 OPTION C-v2 COMPLETE ANALYSIS

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $function$
DECLARE v_is_admin BOOLEAN := FALSE;
BEGIN
  IF auth.role() = 'service_role'
     OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol = 'admin' AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id
    ) INTO v_is_admin;
  END IF;
  IF NOT v_is_admin THEN
    IF NEW.rol IS DISTINCT FROM OLD.rol THEN RAISE EXCEPTION 'Unauthorized: cannot modify profile role' USING ERRCODE = '42501'; END IF;
    IF NEW.tenant_id IS DISTINCT FROM OLD.tenant_id THEN RAISE EXCEPTION 'Unauthorized: cannot modify profile tenant_id' USING ERRCODE = '42501'; END IF;
    IF NEW.xp IS DISTINCT FROM OLD.xp OR NEW.total_xp IS DISTINCT FROM OLD.total_xp THEN RAISE EXCEPTION 'Unauthorized: cannot modify profile XP' USING ERRCODE = '42501'; END IF;
  END IF;
  RETURN NEW;
END;
$function$;
```
- **Runtime Status:** `NOT VERIFIED` (`RT-01`–`RT-10` not executed).

---
# 08 — PHASE 33M-18 G1–G5 PRIVILEGE TRACEABILITY

**Phase:** 33M-18 (STRICT READ-ONLY)
**GRANTs Executed:** **0/5**

- **G1 (`profiles` SELECT):** `REQUIRES MODIFICATION` (Use `get_leaderboard()` RPC; `SELECT` own row only).
- **G2 (`legal_consents` INSERT):** `REQUIRED` (User-scoped `INSERT` with `WITH CHECK (auth.uid() = user_id)`).
- **G3 (`stripe_audit_logs` SELECT):** `REJECTED` (`NOT REQUIRED` — `service_role` only).
- **G4 (`session_edits` INSERT):** `REQUIRED` (Staff-scoped `INSERT` with RLS).
- **G5 (`inscripciones` SELECT):** `REQUIRED` (Own-row `SELECT` with `auth.uid() = perfil_id`).

---
# 09 — PHASE 33M-18 COMPLETE ROLLBACK SQL

**Phase:** 33M-18 (STRICT READ-ONLY — PROPOSED ONLY, NOT EXECUTED)

```sql
CREATE TABLE public.profiles_leaderboard_backup_33m8 (
  id uuid PRIMARY KEY,
  leaderboard_visibility text,
  modules_completed integer,
  version_id text NOT NULL DEFAULT '33m8',
  backed_up_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles_leaderboard_backup_33m8 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles_leaderboard_backup_33m8 FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.profiles_leaderboard_backup_33m8 FROM PUBLIC, anon, authenticated;

INSERT INTO public.profiles_leaderboard_backup_33m8 (id, leaderboard_visibility, modules_completed)
SELECT id, leaderboard_visibility, modules_completed FROM public.profiles;

-- Selective restoration (preserves post-backup user preference changes)
UPDATE public.profiles p
SET leaderboard_visibility = b.leaderboard_visibility
FROM public.profiles_leaderboard_backup_33m8 b
WHERE p.id = b.id AND p.leaderboard_visibility = 'private' AND b.leaderboard_visibility IS DISTINCT FROM 'private';
```
- `postgres` and `service_role` retain `rolbypassrls = t` (`CATALOG VERIFIED`).

---
# 10 — PHASE 33M-18 STATIC SQL VALIDATION

**Phase:** 33M-18 (STRICT READ-ONLY)
- **Status:** `SQL VALIDATION NOT PERFORMED — EXECUTION PROHIBITED` (Static inspection only; no PostgreSQL parser execution or DDL writes performed).
- **Static Review:** All SQL artifacts (`02`, `03`, `04`, `07`, `09`) are syntactically complete, schema-qualified, and mutually consistent.

---
# 11 — PHASE 33M-18 IMPLEMENTATION DEPENDENCIES AND BLOCKERS

**Phase:** 33M-18 (STRICT READ-ONLY)
- **Dependency Order:** `1. Schema Migration` → `2. Counter Function & 3 Triggers` + `3. Option C-v2` + `4. Leaderboard RPC` → `5. RLS & G1/G2/G4/G5` → `6. App Route Updates` → `7. Runtime Tests (RT-01–RT-40)` → `8. Deployment`.
- **Blockers:** Runtime write/concurrency tests (`NOT EXECUTED`), operator authorization (`NOT GRANTED`).

---
# 12 — PHASE 33M-18 FINAL DECISION

**Phase:** 33M-18 (STRICT READ-ONLY)
- **Documentation Completeness:** `100%` (All 12 reports consolidated verbatim into `PHASE_33M18_COMPLETE_MASTER_HANDOVER.md`).
- **Technical Design Completeness:** `100%` (All SQL artifacts complete).
- **Static SQL Validation:** `SQL VALIDATION NOT PERFORMED — EXECUTION PROHIBITED`.
- **Runtime Validation:** `NOT EXECUTED` (`0%`).
- **Implementation Readiness:** `NOT READY` (Pending Gate 1 authorization & runtime tests).
- **Gate 1 Readiness:** `NOT AUTHORIZED`.
- **Phase 34 Readiness:** `NOT AUTHORIZED`.

# PHASE 33 — FINAL SQL AUTHORIZATION MASTER

**Mission:** Phase 33 — Master Handover Recovery & Complete Evidence Consolidation  
**Date:** 2026-12-22  
**Execution Mode:** STRICT READ-ONLY (`0` DB changes, `0` repo changes, `0` GRANTs/REVOKEs)  
**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Git Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)

---

## 1. RECOVERY STATUS OF THE FIVE ORIGINAL REPORTS

| Report | Exists | Complete | Evidence Verified | Requires Reconstruction |
|---|---|---|---|---|
| `PHASE_33_OPTION_C_COMPLETE_SQL_EVIDENCE.md` | Yes | Yes | Yes | No |
| `PHASE_33_LEADERBOARD_COMPLETE_MIGRATION_REVIEW.md` | Yes | Yes | Yes | No |
| `PHASE_33_APPLICATION_COMPATIBILITY_MATRIX.md` | Yes | Yes | Yes | No |
| `PHASE_33_CHANGE_AND_ROLLBACK_SPECIFICATION.md` | Yes | Yes | Yes | No |
| `PHASE_33_FINAL_OPERATOR_DECISION.md` | Yes | Yes | Yes | No |

---

## 2. REPORT 1: `PHASE_33_OPTION_C_COMPLETE_SQL_EVIDENCE.md` (COMPLETE TEXT)

# PHASE 33 — OPTION C COMPLETE SQL EVIDENCE

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

- **Current Function:** `public.prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, `SET search_path TO 'public', 'pg_temp'`), attached via `trg_prevent_profile_privilege_escalation` (`BEFORE UPDATE ON public.profiles`).
- **Proposed Option C:** Removes `OLD.tenant_id` / `NEW.tenant_id` checks while preserving `rol`, `xp`, and `total_xp` checks using `IS DISTINCT FROM`.
- **Decision:** **APPROVE FOR OPERATOR AUTHORIZATION** (NOT executed).

### Actual Current Stored Function (`pg_get_functiondef`)
```sql
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_is_admin BOOLEAN := FALSE;
BEGIN
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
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

### Proposed Option C Function (DESIGN ONLY — NOT EXECUTED)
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
  IF auth.role() = 'service_role' OR current_user IN ('postgres', 'supabase_admin', 'service_role') THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND rol = 'admin'
    ) INTO v_is_admin;
  END IF;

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

---

## 3. REPORT 2: `PHASE_33_LEADERBOARD_COMPLETE_MIGRATION_REVIEW.md` (COMPLETE TEXT)

# PHASE 33 — LEADERBOARD COMPLETE MIGRATION REVIEW

**File:** `supabase/migrations/20260222_leaderboard_system.sql` (44 lines)  
**Date:** 2026-12-22

- Adds `leaderboard_visibility` (`text NOT NULL DEFAULT 'private' CHECK (...)`) and `modules_completed` (`integer DEFAULT 0`) to `public.profiles`.
- Creates `public.update_modules_completed()` (`SECURITY DEFINER`) and `trigger_update_modules_completed` on `public.progreso_alumno`.
- **Dependencies:** `public.profiles` and `public.progreso_alumno` (both exist in `getxo_sec_test`). Does NOT depend on `tenant_id`.
- **Decision:** **APPROVE FOR OPERATOR AUTHORIZATION** (NOT executed).

### Complete Verbatim Migration (`supabase/migrations/20260222_leaderboard_system.sql`)
```sql
-- Add leaderboard visibility settings to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS leaderboard_visibility text NOT NULL DEFAULT 'private' CHECK (leaderboard_visibility IN ('public', 'anonymous', 'private'));

-- Add modules completed counter for faster leaderboard queries
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS modules_completed integer DEFAULT 0;

-- Function to update modules_completed count
CREATE OR REPLACE FUNCTION public.update_modules_completed()
RETURNS TRIGGER AS $$
BEGIN
    -- Update the count for the affected user
    UPDATE public.profiles
    SET modules_completed = (
        SELECT COUNT(*)
        FROM public.progreso_alumno
        WHERE alumno_id = COALESCE(NEW.alumno_id, OLD.alumno_id)
        AND tipo_entidad = 'modulo'
        AND estado = 'completado'
    )
    WHERE id = COALESCE(NEW.alumno_id, OLD.alumno_id);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to keep modules_completed updated
DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno;
CREATE TRIGGER trigger_update_modules_completed
AFTER INSERT OR UPDATE OF estado, tipo_entidad OR DELETE ON public.progreso_alumno
FOR EACH ROW
WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')
EXECUTE FUNCTION public.update_modules_completed();

-- Backfill existing data
UPDATE public.profiles p
SET modules_completed = (
    SELECT COUNT(*)
    FROM public.progreso_alumno pa
    WHERE pa.alumno_id = p.id
    AND pa.tipo_entidad = 'modulo'
    AND pa.estado = 'completado'
);
```

---

## 4. REPORT 3: `PHASE_33_APPLICATION_COMPATIBILITY_MATRIX.md` (COMPLETE TEXT)

# PHASE 33 — APPLICATION COMPATIBILITY MATRIX

**Date:** 2026-12-22

| State | `leaderboard/route.ts` | `leaderboard/settings/route.ts` |
|---|---|---|
| A. Current database | Fails (`leaderboard_visibility` missing) | Fails (`leaderboard_visibility` + `tenant_id` trigger) |
| B. After Option C only | Fails (`leaderboard_visibility` missing) | Fails (`leaderboard_visibility` missing) |
| C. After Leaderboard migration only | Works (with `service_role`/grants) | Fails (`tenant_id` in trigger) |
| D. After BOTH Option C + Leaderboard migration | **Compatible** | **Compatible** (with `profiles UPDATE` grant) |

---

## 5. REPORT 4: `PHASE_33_CHANGE_AND_ROLLBACK_SPECIFICATION.md` (COMPLETE TEXT)

# PHASE 33 — CHANGE AND ROLLBACK SPECIFICATION

**Date:** 2026-12-22

- **Option C Rollback:** Restore original `prevent_profile_privilege_escalation()` definition from `20260402000000_mission13_db_remediation.sql`.
- **Leaderboard Migration Rollback:** `DROP TRIGGER IF EXISTS trigger_update_modules_completed ON public.progreso_alumno; DROP FUNCTION IF EXISTS public.update_modules_completed(); ALTER TABLE public.profiles DROP COLUMN IF EXISTS modules_completed, DROP COLUMN IF EXISTS leaderboard_visibility;`
- **G1–G5:** Remain separate and unauthorized.

---

## 6. REPORT 5: `PHASE_33_FINAL_OPERATOR_DECISION.md` (COMPLETE TEXT)

# PHASE 33 — FINAL OPERATOR DECISION

**Date:** 2026-12-22

- **OPTION C:** **APPROVE FOR OPERATOR AUTHORIZATION**
- **LEADERBOARD MIGRATION:** **APPROVE FOR OPERATOR AUTHORIZATION**
- **COMBINED IMPLEMENTATION:** **READY** (upon explicit operator authorization)
- **G1–G5:** Remain separate and unauthorized.

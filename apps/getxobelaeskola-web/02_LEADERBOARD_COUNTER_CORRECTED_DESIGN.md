# 02 — LEADERBOARD COUNTER CORRECTED DESIGN

**Phase:** 33M-8 (Technical Design Correction — STRICT READ-ONLY)
**Target:** `public.update_modules_completed()` and `trigger_update_modules_completed`

---

## 1. Original Defect & Root Cause (STATIC VERIFIED)
Phase 33M-7 proposed:
```sql
WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')
```
**Root Cause:** For a module-to-lesson transition (`OLD.tipo_entidad = 'modulo'`, `NEW.tipo_entidad = 'unidad'`), `COALESCE(NEW.tipo_entidad, OLD.tipo_entidad)` returns `'unidad'`, so the `WHEN` condition evaluates to `FALSE` and **the trigger never fires**, leaving `modules_completed` stale.

---

## 2. Full Corrected SQL Proposal (PROPOSED ONLY — NOT EXECUTED)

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
WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')
EXECUTE FUNCTION public.update_modules_completed();
```

---

## 3. Scenario & MVCC Summary
- **C01–C18:** All 18 scenarios (including C05 Module→Lesson and C06 Lesson→Module) are now covered by `WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')` and `ARRAY[OLD.alumno_id, NEW.alumno_id]`.
- **MVCC:** Safe under `READ COMMITTED` with `ORDER BY id FOR UPDATE` (`INFERRED`); `REPEATABLE READ` / `SERIALIZABLE` require application retry on `40001`.
- **Runtime Verification:** `NOT EXECUTED — AUTHORIZATION REQUIRED`.

**Final Design Decision:** **ACCEPTED — DESIGN ONLY**.

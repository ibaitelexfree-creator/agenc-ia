# 01 — COUNTER TRIGGER COMPLETE SQL

**Phase:** 33M-12 (Critical SQL Closure — STRICT READ-ONLY)
**Target:** `public.progreso_alumno` -> `public.profiles.modules_completed`

## 1. Three Event-Specific Triggers + Shared Function (`PROPOSED ONLY — NOT EXECUTED`)

```sql
CREATE OR REPLACE FUNCTION public.recalculate_modules_completed(p_student_ids uuid[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_ids uuid[];
  v_id uuid;
BEGIN
  SELECT ARRAY(
    SELECT DISTINCT x FROM unnest(p_student_ids) AS x WHERE x IS NOT NULL ORDER BY x
  ) INTO v_ids;

  IF array_length(v_ids, 1) IS NULL THEN RETURN; END IF;

  PERFORM 1 FROM public.profiles WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;

  FOREACH v_id IN ARRAY v_ids LOOP
    UPDATE public.profiles
    SET modules_completed = (
      SELECT COUNT(DISTINCT entidad_id)
      FROM public.progreso_alumno
      WHERE alumno_id = v_id AND tipo_entidad = 'modulo' AND estado = 'completado'
    )
    WHERE id = v_id;
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.recalculate_modules_completed(uuid[]) FROM PUBLIC;

-- 1. INSERT trigger (NEW only)
CREATE OR REPLACE FUNCTION public.trg_fn_progreso_insert_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[NEW.alumno_id]); RETURN NEW; END; $$;
CREATE TRIGGER trg_progreso_insert_modules AFTER INSERT ON public.progreso_alumno FOR EACH ROW WHEN (NEW.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_insert_modules();

-- 2. DELETE trigger (OLD only)
CREATE OR REPLACE FUNCTION public.trg_fn_progreso_delete_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id]); RETURN OLD; END; $$;
CREATE TRIGGER trg_progreso_delete_modules AFTER DELETE ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_delete_modules();

-- 3. UPDATE trigger (OLD and NEW)
CREATE OR REPLACE FUNCTION public.trg_fn_progreso_update_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id, NEW.alumno_id]); RETURN NEW; END; $$;
CREATE TRIGGER trg_progreso_update_modules AFTER UPDATE OF estado, tipo_entidad, alumno_id ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_update_modules();
```

- **MVCC (`INFERRED` / `RUNTIME NOT VERIFIED`):** Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.
- **Final Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED**.

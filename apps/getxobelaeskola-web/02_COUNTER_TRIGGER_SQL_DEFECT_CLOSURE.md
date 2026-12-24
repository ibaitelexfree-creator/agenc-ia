# 02 — COUNTER TRIGGER SQL DEFECT CLOSURE

**Phase:** 33M-10 (Implementation Readiness Gate — STRICT READ-ONLY)
**Target:** `public.update_modules_completed()` and `trigger_update_modules_completed`

- **Event Handling (`STATIC VERIFIED`):** `AFTER INSERT OR UPDATE OF estado, tipo_entidad, alumno_id OR DELETE ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')` covers all INSERT, DELETE, `modulo -> unidad`, `unidad -> modulo`, and `alumno_id` A→B transitions.
- **Locking SQL (`PROPOSED`):**
  ```sql
  SELECT ARRAY(SELECT DISTINCT x FROM unnest(ARRAY[OLD.alumno_id, NEW.alumno_id]) AS x WHERE x IS NOT NULL ORDER BY x) INTO v_affected_ids;
  PERFORM 1 FROM public.profiles WHERE id = ANY(v_affected_ids) ORDER BY id FOR UPDATE;
  ```
- **Source of Truth (`CATALOG VERIFIED`):** `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`, making `COUNT(DISTINCT entidad_id)` and `COUNT(*)` equivalent.
- **MVCC (`INFERRED` / `RUNTIME NOT VERIFIED`):** Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.
- **Readiness Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED**.

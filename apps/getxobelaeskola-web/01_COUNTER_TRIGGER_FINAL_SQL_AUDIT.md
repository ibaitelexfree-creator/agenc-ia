# 01 — COUNTER TRIGGER FINAL SQL AUDIT

**Phase:** 33M-11 (Final Technical Defect Closure & Evidence Verification — STRICT READ-ONLY)
**Target:** `public.update_modules_completed()` and `progreso_alumno` triggers

- **Catalog (`CATALOG VERIFIED`):** `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`. `COUNT(DISTINCT entidad_id)` and `COUNT(*)` are equivalent.
- **PostgreSQL 15.20 Event-Specific Triggers (`STATIC VERIFIED`):**
  Three separate triggers or a clean `AFTER INSERT OR UPDATE OF estado, tipo_entidad, alumno_id OR DELETE` with `WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')` (valid in PG15 because `OLD` is `NULL` on `INSERT` and `NEW` is `NULL` on `DELETE`, and `NULL = 'modulo' OR 'modulo' = 'modulo'` evaluates to `TRUE`).
- **Locking SQL (`PROPOSED`):**
  ```sql
  SELECT ARRAY(SELECT DISTINCT x FROM unnest(ARRAY[OLD.alumno_id, NEW.alumno_id]) AS x WHERE x IS NOT NULL ORDER BY x) INTO v_affected_ids;
  PERFORM 1 FROM public.profiles WHERE id = ANY(v_affected_ids) ORDER BY id FOR UPDATE;
  ```
- **MVCC (`INFERRED` / `RUNTIME NOT VERIFIED`):** Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.
- **Final Decision:** **DESIGN READY** / **RUNTIME NOT VERIFIED**.

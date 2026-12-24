# 03 — PHASE 33M-17 COUNTER TRIGGER AND CONCURRENCY CLOSURE

**Phase:** 33M-17 (STRICT READ-ONLY)
- **Catalog (`CATALOG VERIFIED`):** `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`.
- **Proposed SQL (`SQL PROPOSED` — NOT EXECUTED):** `recalculate_modules_completed(uuid[])` (`SECURITY DEFINER SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`, `ORDER BY id FOR UPDATE`, `COUNT(DISTINCT entidad_id)`) + 3 event triggers (`trg_progreso_insert_modules`, `trg_progreso_delete_modules`, `trg_progreso_update_modules`).
- **Concurrency (`INFERRED` / `NOT VERIFIED`):** Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.

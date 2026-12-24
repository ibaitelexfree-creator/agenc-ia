# 03 — PHASE 33M-16 COUNTER TRIGGER AND CONCURRENCY AUDIT

**Phase:** 33M-16 (STRICT READ-ONLY)

- **Catalog (`CATALOG VERIFIED`):** `public.progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`. `update_modules_completed` / `recalculate_modules_completed` are not installed.
- **Proposed SQL (`SQL PROPOSED` — NOT EXECUTED):** `recalculate_modules_completed(uuid[])` (`SECURITY DEFINER SET search_path = public, pg_temp`, `REVOKE ALL FROM PUBLIC`, `ORDER BY id FOR UPDATE`, `COUNT(DISTINCT entidad_id)`) + 3 event-specific triggers (`trg_progreso_insert_modules`, `trg_progreso_delete_modules`, `trg_progreso_update_modules`).
- **Concurrency (`INFERRED` / `NOT VERIFIED`):** Safe under `READ COMMITTED` (`FOR UPDATE` + fresh statement snapshot); `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.

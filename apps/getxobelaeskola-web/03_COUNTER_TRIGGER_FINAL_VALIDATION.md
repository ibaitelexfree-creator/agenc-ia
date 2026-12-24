# 03 — COUNTER TRIGGER FINAL VALIDATION

**Phase:** 33M-14 (Schema-First SQL Validation & Privilege Closure — STRICT READ-ONLY)

- Depends on `01_SCHEMA_FIRST_COMPLETE_MIGRATION.md` adding `profiles.modules_completed`.
- Three independent event triggers (`trg_progreso_insert_modules`, `trg_progreso_delete_modules`, `trg_progreso_update_modules`) call `recalculate_modules_completed(uuid[])` with `ORDER BY id FOR UPDATE` and `COUNT(DISTINCT entidad_id)`.
- `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` (`CATALOG VERIFIED`).
- MVCC (`INFERRED` / `NOT VERIFIED` at runtime): Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.

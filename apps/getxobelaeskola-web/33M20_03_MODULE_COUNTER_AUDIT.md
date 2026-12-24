# 33M20_03 — MODULE COUNTER TRIGGERS AUDIT

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Targets:** `public.recalculate_modules_completed(uuid[])`, `trg_progreso_insert_modules`, `trg_progreso_delete_modules`, `trg_progreso_update_modules`  
**Decision:** **PARTIAL PASS** (Design complete; `NOT INSTALLED`; runtime concurrency `NOT VERIFIED`)

---

## 1. Static vs. Inferred vs. Runtime Classification

Source: `03_PHASE_33M18_COMPLETE_COUNTER_TRIGGER_SQL.md`, `PHASE_33M19_02_COUNTER_CONCURRENCY_AUDIT.md`

### A. Statically Established from SQL (`SQL PROPOSED` — NOT INSTALLED)
1. **Student A → Student B transitions:** `trg_fn_progreso_update_modules()` passes `ARRAY[OLD.alumno_id, NEW.alumno_id]` to `recalculate_modules_completed(uuid[])`, so both old and new students are recalculated.
2. **Module → non-module & non-module → module transitions:** `trg_progreso_update_modules` fires `AFTER UPDATE OF estado, tipo_entidad, alumno_id` with `WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')`, capturing both directions.
3. **Completion state changes:** `AFTER UPDATE OF estado, ...` triggers recalculation when `estado` changes; `COUNT(DISTINCT entidad_id)` filters `tipo_entidad = 'modulo' AND estado = 'completado'`.
4. **Null/duplicate IDs:** `SELECT ARRAY(SELECT DISTINCT x FROM unnest(p_student_ids) AS x WHERE x IS NOT NULL ORDER BY x)` deduplicates, removes `NULL`, and sorts IDs.
5. **SECURITY DEFINER, Ownership & ACL:** All four functions use `SECURITY DEFINER SET search_path = public, pg_temp`. `REVOKE ALL ON FUNCTION public.recalculate_modules_completed(uuid[]) FROM PUBLIC;` is included.

### B. Inferred from PostgreSQL Semantics (`INFERRED`)
1. **Lock ordering & deadlocks:** `PERFORM 1 FROM public.profiles WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;` acquires row locks in ascending `id` order, preventing lock-order inversion deadlocks between concurrent `recalculate_modules_completed` calls.
2. **`READ COMMITTED` concurrency:** Under `READ COMMITTED`, each statement inside the function sees a fresh snapshot after acquiring `FOR UPDATE`, so `COUNT(DISTINCT entidad_id)` reflects committed changes from prior transactions.
3. **Repeated recalculation:** Row-level `FOR EACH ROW` triggers execute `recalculate_modules_completed` once per affected row, causing redundant `UPDATE public.profiles` statements during multi-row bulk operations. *(Optional optimization: statement-level triggers with transition tables `REFERENCING OLD TABLE / NEW TABLE` could batch multi-row updates; not a blocker.)*
4. **Trigger installation idempotency:** The proposed `CREATE TRIGGER` statements do not include `DROP TRIGGER IF EXISTS` or `CREATE OR REPLACE TRIGGER` (PostgreSQL 14+), so re-running them without dropping existing triggers would fail.
5. **Backfill requirements:** Existing `profiles.modules_completed` values are not automatically synchronized by `CREATE TRIGGER`; a one-time backfill of existing rows is required upon installation.

### C. Requires Prohibited Runtime Testing (`NOT VERIFIED`)
- Actual concurrent `READ COMMITTED` / `REPEATABLE READ` / `SERIALIZABLE` (`40001` retry) behavior and deadlock freedom under load.
- End-to-end trigger execution on `progreso_alumno` in `getxo_sec_test`.

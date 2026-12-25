# 02 — COUNTER TRIGGER AND CONCURRENCY ANALYSIS

**Phase:** 33M-15 (Evidence-Based SQL Design Closure — STRICT READ-ONLY)

- **Proposed SQL (`PROPOSED — NOT EXECUTED`):** `recalculate_modules_completed(uuid[])` + 3 event triggers (`trg_progreso_insert_modules`, `trg_progreso_delete_modules`, `trg_progreso_update_modules`).
- **BIGINT Compatibility:** `COUNT(DISTINCT entidad_id)` returns `bigint`, which PostgreSQL implicitly casts to `integer` on `UPDATE public.profiles SET modules_completed = ...` (safe for module counts < 2.14B).
- **Concurrency (`INFERRED` / `NOT VERIFIED` at runtime):** Under `READ COMMITTED`, `PERFORM 1 FROM public.profiles WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;` serializes concurrent updates per student and takes a fresh statement snapshot after lock acquisition. Under `REPEATABLE READ`/`SERIALIZABLE`, `40001` retry is required.

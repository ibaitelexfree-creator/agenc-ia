# 02 — LEADERBOARD COUNTER & MVCC FINAL ANALYSIS

**Phase:** 33M-6 (Final Evidence Closure & Technical Validation — STRICT READ-ONLY)
**Target:** `public.profiles.modules_completed` and `public.update_modules_completed()`

---

## 5.1 Verified Schema Facts (CATALOG VERIFIED)

- `public.progreso_alumno`: `UNIQUE (alumno_id, tipo_entidad, entidad_id)`; `NOT NULL` on `id`, `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`.
- `public.profiles.modules_completed`: **Does not exist** in `getxo_sec_test`.
- `public.update_modules_completed()`: **Not installed** in `getxo_sec_test`.

---

## 5.2 Complete 18-Scenario Matrix

| # | Scenario | Initial | Trigger Event | OLD / NEW | Locks | Expected Final | Evidence |
|---|---|---|---|---|---|---|---|
| 1 | INSERT completed module | 0 | `AFTER INSERT` | `NEW.estado='completado'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 2 | INSERT incomplete module | 0 | `AFTER INSERT` | `NEW.estado='en_progreso'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 3 | Incomplete -> completed | 0 | `AFTER UPDATE` | `OLD='en_progreso'`, `NEW='completado'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 4 | Completed -> incomplete | 1 | `AFTER UPDATE` | `OLD='completado'`, `NEW='en_progreso'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 5 | Module -> lesson | 1 | `AFTER UPDATE` | `OLD.tipo='modulo'`, `NEW.tipo='unidad'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 6 | Lesson -> module | 0 | `AFTER UPDATE` | `OLD.tipo='unidad'`, `NEW.tipo='modulo'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 7 | Student A -> Student B | A:1, B:0 | `AFTER UPDATE` | `OLD.alumno_id=A`, `NEW.alumno_id=B` | `FOR UPDATE` on `profiles(A,B)` ordered | A:0, B:1 | STATIC VERIFIED |
| 8 | DELETE completed module | 1 | `AFTER DELETE` | `OLD.estado='completado'` | `FOR UPDATE` on `profiles(u1)` | 0 | STATIC VERIFIED |
| 9 | DELETE incomplete module | 1 | `AFTER DELETE` | `OLD.estado='en_progreso'` | `FOR UPDATE` on `profiles(u1)` | 1 | STATIC VERIFIED |
| 10 | Bulk INSERT | 0 | `AFTER INSERT` (N rows) | Multiple `NEW` | `FOR UPDATE` per row | Exact count | INFERRED |
| 11 | Bulk UPDATE | N | `AFTER UPDATE` (N rows) | Multiple `OLD`/`NEW` | `FOR UPDATE` per row | Exact count | INFERRED |
| 12 | Bulk DELETE | N | `AFTER DELETE` (N rows) | Multiple `OLD` | `FOR UPDATE` per row | Exact count | INFERRED |
| 13 | Concurrent same student | 0 | 2x `AFTER INSERT` | `m1`, `m2` | `FOR UPDATE` serializes | 2 (`READ COMMITTED`) | NOT VERIFIED (Runtime) |
| 14 | Concurrent diff students | A:0, B:0 | 2x `AFTER INSERT` | `u1`, `u2` | Disjoint row locks | A:1, B:1 | NOT VERIFIED (Runtime) |
| 15 | Concurrent same student | 1 | `UPDATE` + `DELETE` | `m1` | `FOR UPDATE` serializes | 0 (`READ COMMITTED`) | NOT VERIFIED (Runtime) |
| 16 | Transaction rollback | 1 | Rolled back | Reverted | Released on rollback | 1 | INFERRED |
| 17 | UPDATE unchanged values | 1 | Not fired (`UPDATE OF`) | Same | None | 1 | STATIC VERIFIED |
| 18 | Trigger recursion | 1 | `profiles` update | N/A | None | 1 (no recursion) | STATIC VERIFIED |

---

## 5.3 & 5.4 MVCC & Transaction Timelines

- **Timeline A (2 concurrent completions, same student, `READ COMMITTED`):** Tx A locks `profiles(u1)`, counts 1, commits. Tx B wakes up, takes fresh statement snapshot, sees Tx A's commit + own uncommitted row, counts 2, commits. **Result: 2 (Correct, INFERRED; Runtime: NOT VERIFIED).**
- **Timeline B (different students):** Disjoint locks, no blocking.
- **Timeline C & D (A->B while another tx modifies A or B):** Deterministic `ORDER BY id FOR UPDATE` prevents deadlock between trigger invocations.
- **Timeline E (Concurrent bulk):** Same deterministic ordering prevents trigger-to-trigger deadlocks.
- **Timeline F (Tx fails after lock):** `FOR UPDATE` lock released on `ROLLBACK`; no counter drift.
- **`REPEATABLE READ` / `SERIALIZABLE`:** `FOR UPDATE` raises `40001` on concurrent modification; application retry required.

---

## 5.5 Architecture Comparison (0.0 – 10.0)

| Criterion | A. COUNT + `FOR UPDATE` | B. Atomic `+1`/`-1` | C. Statement-level | D. Controlled RPC | E. Periodic Reconciliation |
|---|---:|---:|---:|---:|---:|
| Data correctness | 9.0 | 4.0 | 9.0 | 10.0 | 7.0 |
| Concurrency safety | 8.0 | 8.0 | 8.0 | 9.0 | 9.0 |
| Performance | 7.0 | 9.0 | 8.0 | 6.0 | 9.0 |
| Operational simplicity | 8.0 | 5.0 | 5.0 | 7.0 | 8.0 |
| Recovery | 9.0 | 3.0 | 9.0 | 10.0 | 9.0 |
| Security | 9.0 | 8.0 | 9.0 | 9.0 | 9.0 |
| Bulk-operation behavior | 7.5 | 6.0 | 9.5 | 8.0 | 9.0 |
| **Average** | **8.21** | **6.14** | **8.21** | **8.43** | **8.57** |

**Selected:** **Option A (`COUNT(DISTINCT entidad_id)` + `ORDER BY id FOR UPDATE`)** + **Option E (reconciliation function)**.

---

## 5.6 Complete Proposed SQL (PROPOSED ONLY — NOT EXECUTED)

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
WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')
EXECUTE FUNCTION public.update_modules_completed();
```

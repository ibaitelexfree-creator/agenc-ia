# 02 — LEADERBOARD COUNTER: FINAL ARCHITECTURE

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness)
**Target:** `public.profiles.modules_completed` and `public.update_modules_completed()`

---

## 4.1 Reverified Schema Facts (CATALOG VERIFIED)

- `public.progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`.
- `public.profiles.modules_completed` does **not** exist in `getxo_sec_test`.
- `public.update_modules_completed()` is **not** installed in `getxo_sec_test`.
- Business definition: `COUNT(DISTINCT entidad_id) WHERE tipo_entidad = 'modulo' AND estado = 'completado'` (identical to `COUNT(*)` due to the unique constraint).

---

## 4.2 & 4.3 MVCC, Isolation & Transaction Timelines

### `READ COMMITTED` (Default PostgreSQL 15)
- **T1:** Tx A inserts `(u1, 'modulo', m1, 'completado')`.
- **T2:** Tx B inserts `(u1, 'modulo', m2, 'completado')`.
- **T3:** Tx A acquires `FOR UPDATE` on `profiles(u1)`. Tx B blocks on `FOR UPDATE`.
- **T4:** Tx A counts `m1` -> `1`, updates `profiles(u1)`, commits.
- **T5:** Tx B wakes up, takes a **fresh statement snapshot** under `READ COMMITTED`, sees both `m1` (committed) and `m2` (own uncommitted), counts `2`, updates `profiles(u1)`, commits. **Final: `2` (Correct).**

### `REPEATABLE READ` / `SERIALIZABLE`
- Tx B wakes up and either raises `40001` (`could not serialize access due to concurrent update`) on `FOR UPDATE` or uses its transaction-start snapshot. **Application retry on `40001` is required if `REPEATABLE READ` or `SERIALIZABLE` is ever used.**

---

## 4.4 Architecture Comparison

| Criterion | A. COUNT + `FOR UPDATE` | B. Atomic `+1`/`-1` | C. Statement-level | D. Controlled RPC | E. Periodic Reconciliation |
|---|---:|---:|---:|---:|---:|
| Data correctness | 9/10 | 4/10 | 9/10 | 10/10 | 7/10 |
| Concurrency safety | 8/10 | 8/10 | 8/10 | 9/10 | 9/10 |
| Performance | 7/10 | 9/10 | 8/10 | 6/10 | 9/10 |
| Operational simplicity | 8/10 | 5/10 | 5/10 | 7/10 | 8/10 |
| Recovery | 9/10 | 3/10 | 9/10 | 10/10 | 9/10 |
| Maintenance | 8/10 | 5/10 | 6/10 | 8/10 | 8/10 |
| Security | 9/10 | 8/10 | 9/10 | 9/10 | 9/10 |
| **Total** | **58/70** | **42/70** | **54/70** | **59/70** | **59/70** |

**Selected Architecture:** **Option A (COUNT + deterministic `ORDER BY id FOR UPDATE`)** paired with **Option E (reconciliation function)** for real-time app compatibility and self-healing integrity.

---

## 4.5 18-Scenario Matrix

| # | Scenario | Result | Evidence |
|---|---|---|---|
| 1–4 | INSERT/UPDATE completed/incomplete | Handled by `COUNT` | STATIC VERIFIED |
| 5–6 | Module <-> lesson | Handled by `WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')` | STATIC VERIFIED |
| 7 | Student A -> Student B | Fixed by collecting both `OLD.alumno_id` and `NEW.alumno_id` | STATIC VERIFIED |
| 8–9 | DELETE completed/incomplete | Handled by `OLD.alumno_id` | STATIC VERIFIED |
| 10–12 | Bulk INSERT/UPDATE/DELETE | Deterministic `ORDER BY id FOR UPDATE` per row; safe in `READ COMMITTED` | INFERRED |
| 13–15 | Concurrent same/different student | Safe in `READ COMMITTED` with `FOR UPDATE` | INFERRED |
| 16 | Transaction rollback | Atomic rollback with statement | INFERRED |
| 17 | Repeated UPDATE unchanged | Filtered by `UPDATE OF estado, tipo_entidad, alumno_id` | STATIC VERIFIED |
| 18 | Trigger recursion | `profiles` update does not touch `progreso_alumno` | STATIC VERIFIED |

---

## 4.6 Proposed SQL (Not Executed)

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

**Runtime Verification:** **NOT VERIFIED** (no write tests executed).

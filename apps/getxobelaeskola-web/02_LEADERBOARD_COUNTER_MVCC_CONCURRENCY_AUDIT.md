# 02 — LEADERBOARD COUNTER: MVCC AND CONCURRENCY AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)
**Target:** `public.profiles.modules_completed` and `public.update_modules_completed()`

---

## B1. Schema and Business Validation (CATALOG VERIFIED)

Inspected `public.progreso_alumno` in `getxo_sec_test`:
- `alumno_id`: `uuid NOT NULL` (FK `progreso_alumno_alumno_id_fkey` -> `profiles(id) ON DELETE CASCADE`)
- `tipo_entidad`: `text NOT NULL`, `CHECK (tipo_entidad IN ('nivel', 'curso', 'modulo', 'unidad'))`
- `entidad_id`: `uuid NOT NULL`
- `estado`: `text NOT NULL DEFAULT 'no_iniciado'`, `CHECK (estado IN ('no_iniciado', 'en_progreso', 'completado', 'bloqueado'))`
- **Unique Constraint:** `progreso_alumno_alumno_id_tipo_entidad_entidad_id_key UNIQUE (alumno_id, tipo_entidad, entidad_id)`

**Validation Result:**
- Because `(alumno_id, tipo_entidad, entidad_id)` is `UNIQUE` and `NOT NULL`, `COUNT(DISTINCT entidad_id)` and `COUNT(*)` are mathematically identical.
- `profiles.modules_completed` does **not** exist yet in `getxo_sec_test` (CATALOG VERIFIED).

---

## B2. MVCC and Isolation Analysis (PostgreSQL 15)

Analyzing the proposed trigger pattern:
```sql
PERFORM 1 FROM public.profiles WHERE id = ANY(v_affected_ids) ORDER BY id FOR UPDATE;
UPDATE public.profiles SET modules_completed = (
  SELECT COUNT(DISTINCT entidad_id) FROM public.progreso_alumno
  WHERE alumno_id = v_id AND tipo_entidad = 'modulo' AND estado = 'completado'
) WHERE id = v_id;
```

### Concurrency Timeline: `READ COMMITTED` (Default in PostgreSQL 15)
- **T1:** Tx A inserts `(user1, 'modulo', mod1, 'completado')` into `progreso_alumno`.
- **T2:** Tx B inserts `(user1, 'modulo', mod2, 'completado')` into `progreso_alumno`.
- **T3:** Tx A acquires `FOR UPDATE` lock on `profiles(user1)`. Tx B blocks on `FOR UPDATE`.
- **T4:** Tx A runs `SELECT COUNT(...)`: sees `mod1` (own uncommitted write), does NOT see `mod2` (Tx B uncommitted). Writes `modules_completed = 1`.
- **T5:** Tx A commits. Lock on `profiles(user1)` is released.
- **T6:** Tx B wakes up from `FOR UPDATE`. Under `READ COMMITTED`, Tx B's `UPDATE` takes a **fresh statement snapshot**! It sees **both** `mod1` (now committed by Tx A) and `mod2` (own uncommitted write). Writes `modules_completed = 2`.
- **T7:** Tx B commits. Final state: `2` (CORRECT).

### Concurrency Timeline: `REPEATABLE READ` / `SERIALIZABLE`
- Under `REPEATABLE READ`, Tx B's `UPDATE` uses **Tx B's transaction-start snapshot**, NOT a fresh statement snapshot!
- At T6, Tx B's `SELECT COUNT(...)` does **not** see Tx A's `mod1`, so Tx B writes `modules_completed = 1` (stale overwrite!) unless `FOR UPDATE` triggers `ERROR: could not serialize access due to concurrent update` (`40001`).
- In PostgreSQL 15 `REPEATABLE READ`, `SELECT ... FOR UPDATE` on a row modified by a concurrent committed transaction **raises `40001` (serialization failure)**, requiring application-level retry.

### Deadlock Analysis
- Locking `profiles` rows in deterministic `ORDER BY id` prevents deadlocks between multiple `update_modules_completed()` calls.
- However, if another transaction locks `profiles` first and then `progreso_alumno`, while `update_modules_completed()` locks `progreso_alumno` (via `INSERT`/`UPDATE`) and then `profiles` (`FOR UPDATE`), a **cross-table deadlock** is theoretically possible.

---

## B3. Architecture Comparison (0.0 – 10.0)

| Architecture | Correctness | Concurrency | Complexity | Performance | Recovery | Maintenance | Integrity | App Compat | Avg |
|---|---|---|---|---|---|---|---|---|---|
| 1. Current trigger (`COUNT(*)`, no lock) | 4.0 | 3.0 | 9.0 | 7.0 | 6.0 | 8.0 | 4.0 | 9.0 | 6.25 |
| 2. Trigger + `FOR UPDATE` + `READ COMMITTED` | 8.5 | 7.5 | 7.0 | 7.0 | 8.0 | 7.5 | 8.5 | 9.5 | **7.94** |
| 3. Atomic incremental (`+1`/`-1`) | 5.0 | 8.5 | 6.0 | 9.5 | 3.0 | 5.0 | 5.0 | 9.0 | 6.25 |
| 4. Deferred / statement-level aggregation | 9.0 | 8.5 | 4.5 | 8.0 | 8.0 | 6.0 | 9.0 | 9.5 | 7.81 |
| 5. Controlled RPC recalculation | 9.5 | 9.0 | 7.5 | 6.5 | 9.5 | 8.5 | 9.5 | 6.0 | 8.25 |
| 6. Periodic reconciliation | 7.0 | 9.5 | 8.0 | 9.5 | 9.0 | 7.5 | 7.0 | 8.0 | 8.19 |

**Recommendation:** Option 2 (Trigger with `ORDER BY id FOR UPDATE` + `SET search_path = public, pg_temp`) paired with Option 6 (periodic reconciliation query) provides the best balance of real-time app compatibility and data integrity.

---

## B4. 18-Scenario Matrix

| # | Scenario | Status | Evidence Classification |
|---|---|---|---|
| 1 | INSERT completed module | Safe in `READ COMMITTED` | STATIC VERIFIED |
| 2 | INSERT incomplete module | No-op (filtered by `WHEN` or `COUNT`) | STATIC VERIFIED |
| 3 | Incomplete -> completed | Increments via `COUNT` | STATIC VERIFIED |
| 4 | Completed -> incomplete | Decrements via `COUNT` | STATIC VERIFIED |
| 5 | Module -> lesson | `WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')` handles | STATIC VERIFIED |
| 6 | Lesson -> module | `WHEN` handles | STATIC VERIFIED |
| 7 | Change `alumno_id` A -> B | **BUG in original `20260222_leaderboard_system.sql`**: only updates `COALESCE(NEW.alumno_id, OLD.alumno_id)` (A is not decremented!) | STATIC VERIFIED |
| 8 | DELETE completed module | Decrements via `OLD.alumno_id` | STATIC VERIFIED |
| 9 | DELETE incomplete module | No-op | STATIC VERIFIED |
| 10 | Bulk INSERT/UPDATE/DELETE | Row-level trigger fires N times; statement-level with transition tables is safer | INFERRED |
| 11 | Concurrent updates same student | Safe in `READ COMMITTED` with `FOR UPDATE`; `40001` in `REPEATABLE READ` | INFERRED |
| 12 | Duplicate progress records | Prevented by `UNIQUE (alumno_id, tipo_entidad, entidad_id)` | CATALOG VERIFIED |
| 13 | NULL `alumno_id` | Prevented by `NOT NULL` constraint | CATALOG VERIFIED |
| 14 | NULL `estado` | Prevented by `NOT NULL` constraint | CATALOG VERIFIED |
| 15 | Existing-data backfill | Must run in controlled batch/transaction | STATIC VERIFIED |
| 16 | Repeated UPDATE unchanged values | `UPDATE OF estado, tipo_entidad` prevents unnecessary firing | STATIC VERIFIED |
| 17 | Transaction rollback | Trigger changes roll back atomically with statement | INFERRED |
| 18 | Trigger recursion | `profiles` update does not touch `progreso_alumno`; no recursion | STATIC VERIFIED |

---

## B5. Proposed Trigger Design (Not Executed)

- **Owner:** `postgres` (with `SECURITY DEFINER SET search_path = public, pg_temp`), `REVOKE ALL ON FUNCTION ... FROM PUBLIC`.
- **Handles `alumno_id` A -> B:** Collects `OLD.alumno_id` and `NEW.alumno_id` into `v_affected_ids`, locks `profiles` `ORDER BY id FOR UPDATE`, and recalculates for each distinct non-null ID.
- **Runtime Verification:** **NOT VERIFIED** (no write tests executed in Phase 33M-4).

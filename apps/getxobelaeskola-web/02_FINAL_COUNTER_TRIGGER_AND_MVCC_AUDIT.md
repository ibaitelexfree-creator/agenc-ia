# 02 — FINAL COUNTER TRIGGER AND MVCC AUDIT

**Phase:** 33M-9 (Final SQL Security Audit & Runtime Readiness Verification — STRICT READ-ONLY)
**Target:** `public.update_modules_completed()` and `trigger_update_modules_completed`

## 1. Catalog & Event Audit
- **Catalog (`CATALOG VERIFIED`):** `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`. `COUNT(DISTINCT entidad_id)` and `COUNT(*)` are mathematically equivalent.
- **Event Coverage (`STATIC VERIFIED`):** `AFTER INSERT OR UPDATE OF estado, tipo_entidad, alumno_id OR DELETE` with `WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')` covers INSERT, DELETE, `modulo -> unidad`, `unidad -> modulo`, and `alumno_id` A→B.
- **Locking (`INFERRED`):** `PERFORM 1 FROM public.profiles WHERE id = ANY(v_affected_ids) ORDER BY id FOR UPDATE;` deterministically locks both `OLD.alumno_id` and `NEW.alumno_id`.
- **MVCC (`INFERRED` / `NOT VERIFIED`):** Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.
- **Final Decision:** **APPROVED WITH CONDITIONS** (Runtime concurrency `NOT VERIFIED`).

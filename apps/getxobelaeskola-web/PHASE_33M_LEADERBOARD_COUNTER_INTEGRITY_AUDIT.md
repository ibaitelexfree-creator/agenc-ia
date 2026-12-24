# PHASE 33M — LEADERBOARD COUNTER INTEGRITY AUDIT

**Date:** 2026-12-22

- **Decision:** **REQUIRES MODIFICATION**
- **Defect 1 (`alumno_id` change):** `COALESCE(NEW.alumno_id, OLD.alumno_id)` only recalculates `NEW.alumno_id`, leaving `OLD.alumno_id`'s `modules_completed` stale.
- **Defect 2 (`tipo_entidad` change):** `WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')` misses `modulo` -> `leccion` transitions because `NEW.tipo_entidad` is `'leccion'`.
- **Corrective Design (DESIGN ONLY — NOT EXECUTED):** Recalculate both `OLD.alumno_id` (if `OLD.tipo_entidad = 'modulo'`) and `NEW.alumno_id` (if `NEW.tipo_entidad = 'modulo'`) with `SET search_path = public, pg_temp`.

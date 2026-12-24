# PHASE 33M-2 — LEADERBOARD COUNTER 18-SCENARIO AUDIT

**Date:** 2026-12-22

- **C01–C04, C06, C08–C10, C12–C18:** Handled by `COUNT(*)` recalculation for `COALESCE(NEW.alumno_id, OLD.alumno_id)` when `COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo'`.
- **C05 (`UPDATE modulo -> leccion`):** **FAIL** — `WHEN (COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo')` evaluates `NEW.tipo_entidad = 'leccion'`, so trigger does NOT fire.
- **C07 (`UPDATE alumno_id A -> B`):** **FAIL** — only `NEW.alumno_id` (B) is recalculated; A's counter becomes stale.
- **C11 (Concurrent updates):** **REQUIRES MODIFICATION** — serialize or recalculate both `OLD` and `NEW` students.
- **Decision:** **REQUIRES MODIFICATION**.

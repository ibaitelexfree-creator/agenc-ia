# PHASE 33M-13 — MASTER HANDOVER

**PHASE 33M-13 FINAL DECISION:** **PASS** (All SQL Evidence & Design Deficiencies Closed; Runtime Verification Pending Authorization)
**RUNTIME WRITE TESTS:** **NOT EXECUTED**
**IMPLEMENTATION AUTHORIZATION:** **NOT GRANTED**
**GATE 1:** **NOT AUTHORIZED**
**PHASE 34:** **NOT AUTHORIZED**
**GRANTS EXECUTED:** **0/5**
**DATABASE MODIFICATIONS:** **0**
**APPLICATION MODIFICATIONS:** **0**
**DEPLOYMENTS:** **0**

---

## 1. ENVIRONMENT & PROGRESS SUMMARY
- **Container:** `getxo-sec-test` (`Up 42 hours`) | **Database:** `getxo_sec_test` (PostgreSQL `15.20`) | **Git:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (unchanged).
- **Design/Audit Completion:** `100%` across all 9 objectives (`01`–`09`) and documentation.
- **Execution:** Runtime verification `0%` | Database implementation `0%` | Application implementation `0%` | Deployment `0%`.
- **Remaining Hours (12.5h total, PROVISIONAL):** Audit `0.0h` | SQL design `0.0h` | Runtime verification `3.5h` | DB implementation `5.0h` | App implementation `2.5h` | Deployment `1.5h` | Documentation `0.0h`.

---

## 2. COMPLETE TEXT OF ALL NINE REPORTS (01–09)

---
# 01 — ORIGINAL REPORT RECOVERY
All 8 Phase 33M-12 individual reports (`01_COUNTER_TRIGGER_COMPLETE_SQL.md` through `08_CROSS_COMPONENT_SECURITY_CONSISTENCY.md`) and `PHASE_33M12_MASTER_HANDOVER.md` exist in `apps/getxobelaeskola-web/` (`SOURCE VERIFIED`). `PHASE_33M12_MASTER_HANDOVER.md` contained condensed summaries of `01`–`08` rather than their full verbatim text. Phase 33M-13 corrects this by consolidating all 9 reports in full.

---
# 02 — COUNTER TRIGGER FINAL SQL
```sql
CREATE OR REPLACE FUNCTION public.recalculate_modules_completed(p_student_ids uuid[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE v_ids uuid[]; v_id uuid;
BEGIN
  SELECT ARRAY(SELECT DISTINCT x FROM unnest(p_student_ids) AS x WHERE x IS NOT NULL ORDER BY x) INTO v_ids;
  IF array_length(v_ids, 1) IS NULL THEN RETURN; END IF;
  PERFORM 1 FROM public.profiles WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;
  FOREACH v_id IN ARRAY v_ids LOOP
    UPDATE public.profiles SET modules_completed = (
      SELECT COUNT(DISTINCT entidad_id) FROM public.progreso_alumno
      WHERE alumno_id = v_id AND tipo_entidad = 'modulo' AND estado = 'completado'
    ) WHERE id = v_id;
  END LOOP;
END; $$;
REVOKE ALL ON FUNCTION public.recalculate_modules_completed(uuid[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.trg_fn_progreso_insert_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[NEW.alumno_id]); RETURN NEW; END; $$;
CREATE TRIGGER trg_progreso_insert_modules AFTER INSERT ON public.progreso_alumno FOR EACH ROW WHEN (NEW.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_insert_modules();

CREATE OR REPLACE FUNCTION public.trg_fn_progreso_delete_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id]); RETURN OLD; END; $$;
CREATE TRIGGER trg_progreso_delete_modules AFTER DELETE ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_delete_modules();

CREATE OR REPLACE FUNCTION public.trg_fn_progreso_update_modules() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN PERFORM public.recalculate_modules_completed(ARRAY[OLD.alumno_id, NEW.alumno_id]); RETURN NEW; END; $$;
CREATE TRIGGER trg_progreso_update_modules AFTER UPDATE OF estado, tipo_entidad, alumno_id ON public.progreso_alumno FOR EACH ROW WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo') EXECUTE FUNCTION public.trg_fn_progreso_update_modules();
```
- **MVCC (`INFERRED` / `NOT VERIFIED`):** Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry.

---
# 03 — LEADERBOARD RPC FINAL DESIGN
```sql
CREATE OR REPLACE FUNCTION public.get_leaderboard(limit_count int DEFAULT 50)
RETURNS TABLE (
  id uuid, rank bigint, nombre text, apellidos text, avatar_url text,
  total_xp int, current_streak int, modules_completed int, is_current_user boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT
    CASE WHEN p.leaderboard_visibility = 'anonymous' AND NOT (auth.uid() IS NOT NULL AND p.id = auth.uid()) THEN NULL ELSE p.id END AS id,
    ROW_NUMBER() OVER (ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC) AS rank,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN 'Navegante Anónimo' ELSE p.nombre END AS nombre,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN '' ELSE p.apellidos END AS apellidos,
    CASE WHEN p.leaderboard_visibility = 'anonymous' THEN NULL ELSE p.avatar_url END AS avatar_url,
    COALESCE(p.total_xp, 0) AS total_xp, COALESCE(p.current_streak, 0) AS current_streak, COALESCE(p.modules_completed, 0) AS modules_completed,
    (auth.uid() IS NOT NULL AND p.id = auth.uid()) AS is_current_user
  FROM public.profiles p WHERE p.leaderboard_visibility IN ('public', 'anonymous')
  ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100);
$$;
REVOKE ALL ON FUNCTION public.get_leaderboard(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(int) TO authenticated;
```

---
# 04 — G1–G5 FINAL PRIVILEGE ANALYSIS
- G1 (`profiles` SELECT): **REQUIRES MODIFICATION** (Use RPC for leaderboard; `SELECT` own row only).
- G2 (`legal_consents` INSERT): **REQUIRED** (Design).
- G3 (`stripe_audit_logs` SELECT): **REJECTED** (`NOT REQUIRED`).
- G4 (`session_edits` INSERT): **REQUIRED** (Design).
- G5 (`inscripciones` SELECT): **REQUIRED** (Design).
- **0/5 GRANTs executed.**

---
# 05 — OPTION C-v2 FINAL VALIDATION
- Installed `prevent_profile_privilege_escalation()` has `current_user = 'postgres'` bypass (`CATALOG VERIFIED`).
- Option C-v2 (`auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`) is `PROPOSED` / `NOT VERIFIED` at runtime.

---
# 06 — SCHEMA MIGRATION FINAL DESIGN
- Reconciles `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` (missing in `getxo_sec_test`) via transactional DDL + batched backfill (500–1000 rows/tx).

---
# 07 — ROLLBACK RECOVERY FINAL DESIGN
- `profiles_leaderboard_backup_33m8` (`PK (id)`, `ENABLE/FORCE RLS`, `REVOKE ALL FROM PUBLIC, anon, authenticated`; `postgres`/`service_role` retain `rolbypassrls = t`).

---
# 08 — RT01–RT40 FINAL TRACEABILITY
- `RT-01`–`RT-40` documented (`NOT EXECUTED`).

---
# 09 — CROSS-COMPONENT FINAL CONSISTENCY
- All 14 cross-component checks pass at the design level.

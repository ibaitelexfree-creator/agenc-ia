# PHASE 33M-8 — MASTER HANDOVER

**Phase:** 33M-8 (Technical Design Correction & Documentary Revalidation — STRICT READ-ONLY)
**Final Decision:** **PARTIAL PASS** (All 5 technical designs corrected and internally consistent; runtime verification remains `NOT EXECUTED — AUTHORIZATION REQUIRED`)
**Implementation Authorization:** **NOT GRANTED**

---

## 1. EXECUTIVE SUMMARY & 2. SCOPE / AUTHORIZATION
Phase 33M-8 resolved three critical design defects from Phase 33M-7:
1. **Leaderboard Privacy RPC NULL Defect:** Fixed `p.id <> auth.uid()` (which leaked UUIDs when `auth.uid()` is `NULL`) to `NOT (auth.uid() IS NOT NULL AND p.id = auth.uid())`.
2. **Counter Trigger `WHEN` Defect:** Fixed `COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo'` (which skipped Module→Lesson transitions) to `OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo'`.
3. **Schema Dependency Gap:** Reconciled all 4 missing columns (`modules_completed`, `leaderboard_visibility`, `current_streak`, `tenant_id`) into the migration plan.

---

## 3. ENVIRONMENT VERIFICATION & 4. PREVIOUS PHASE 33M-7 FINDINGS
- **Container:** `getxo-sec-test` (`Up 41 hours`) | **DB:** `getxo_sec_test` (PostgreSQL `15.20`) | **Git:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (unchanged).
- **Previous 33M-7 Findings:** Confirmed active `current_user = 'postgres'` bypass in `prevent_profile_privilege_escalation()`, UUID leaks in `academy/leaderboard` and `student/leaderboard`, and 0 table-level privileges for `authenticated`.

---

## 5. FULL OBJECTIVE 1 REPORT (`01_LEADERBOARD_PRIVACY_RPC_CORRECTED_DESIGN.md`)
- **Defect:** `p.id <> auth.uid()` evaluates to `UNKNOWN` when `auth.uid()` is `NULL`.
- **Corrected SQL:**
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

## 6. FULL OBJECTIVE 2 REPORT (`02_LEADERBOARD_COUNTER_CORRECTED_DESIGN.md`)
- **Defect:** `COALESCE(NEW.tipo_entidad, OLD.tipo_entidad) = 'modulo'` failed on Module→Lesson.
- **Corrected Trigger:** `WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')` + `ORDER BY id FOR UPDATE` on `ARRAY[OLD.alumno_id, NEW.alumno_id]`.

---

## 7. FULL OBJECTIVE 3 REPORT (`03_COMPLETE_SCHEMA_DEPENDENCY_RECONCILIATION.md`)
- Reconciled `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id` (all 4 missing in `getxo_sec_test`).

---

## 8. FULL OBJECTIVE 4 REPORT (`04_G1_G5_APPLICATION_PRIVILEGE_REVALIDATION.md`)
- **G1 (`profiles` SELECT):** `REQUIRES MODIFICATION` (use RPC for leaderboard; `SELECT` own row only).
- **G2 (`legal_consents` INSERT):** `REQUIRED — WITH CONDITIONS`.
- **G3 (`stripe_audit_logs` SELECT):** `NOT REQUIRED` (uses `service_role`).
- **G4 (`session_edits` INSERT):** `REQUIRED — WITH CONDITIONS`.
- **G5 (`inscripciones` SELECT):** `REQUIRED — WITH CONDITIONS`.
- **0/5 GRANTs executed.**

---

## 9. FULL OBJECTIVE 5 REPORT (`05_OPTION_C_V2_AND_ROLLBACK_REVALIDATION.md`)
- **Option C-v2:** `auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)` — `ACCEPTED — DESIGN ONLY`.
- **Rollback:** `profiles_leaderboard_backup_33m8` with `PK (id)`, `ENABLE/FORCE ROW LEVEL SECURITY`, `REVOKE ALL FROM PUBLIC, anon, authenticated` (`postgres`/`service_role` retain `rolbypassrls = t` for recovery).

---

## 10. CROSS-OBJECTIVE CONSISTENCY AUDIT & 11. CONSOLIDATED DECISION MATRIX
- All 5 objectives are internally consistent: `get_leaderboard()` only references columns added by Objective 3; Option C-v2's `tenant_id` is provided by Objective 3; G1 is scoped to own-row `SELECT` while leaderboard uses `get_leaderboard()`.

---

## 12. RUNTIME TEST PLAN (`NOT EXECUTED — AUTHORIZATION REQUIRED`)
- Option C-v2 (10 tests), Leaderboard Privacy (6 scenarios), Counter Trigger (18 scenarios + MVCC), GRANT/RLS (5 tests), Rollback dry-run.

---

## 13. RISK REGISTER
- **R1 (Critical):** Active `current_user = 'postgres'` bypass in `prevent_profile_privilege_escalation()`.
- **R2 (High):** Real UUIDs leaked in `academy/leaderboard` and `student/leaderboard`.
- **R3 (Medium):** Schema drift on `public.profiles` in `getxo_sec_test`.
- **R4 (Medium):** Runtime MVCC/concurrency behavior `NOT VERIFIED`.

---

## 14. PROGRESS PERCENTAGES & 15. REMAINING HOURS

| Workstream | Completion |
|---|---:|
| Privacy RPC correction | 100% (Design) |
| Counter trigger correction | 100% (Design) |
| Schema reconciliation | 100% (Design) |
| GRANT/RLS revalidation | 100% (Design) |
| Option C-v2 review | 100% (Design) |
| Rollback review | 100% (Design) |
| Cross-objective consistency | 100% |
| Documentation consolidation | 100% |
| Runtime verification | 0% |
| Implementation | 0% |
| Deployment | 0% |

**Remaining Hours (12.5h total, unauthorized):** Documentary: `0.0h` | Static: `0.0h` | Runtime tests: `3.5h` | Implementation: `5.0h` | App dev: `2.5h` | Deployment: `1.5h`.

---

## 16. OUTSTANDING DEPENDENCIES, 17. NEXT ACTION & 18. FINAL DECISION
- **Next Recommended Action:** Request explicit operator authorization for **Gate 1** (Option C-v2 deployment + 10 runtime tests in `getxo_sec_test`).
- **Final Phase 33M-8 Decision:** **PARTIAL PASS** (All designs corrected and consistent; runtime verification pending authorization).

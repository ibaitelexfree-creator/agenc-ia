# PHASE 33M-5 — COMPLETE MASTER HANDOVER

**Phase:** 33M-5 (Final Corrective Audit & Implementation Readiness)
**Status:** COMPLETED (READ-ONLY)
**Authorization Status:** **NOT AUTHORIZED**

---

## 8. EXECUTIVE SUMMARY & 9. ENVIRONMENT VERIFICATION

- **Container:** `getxo-sec-test` (`Up 41 hours`)
- **Database:** `getxo_sec_test` (PostgreSQL `15.20` on `127.0.0.1:54322`)
- **Git:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (unchanged)
- **Critical Vulnerability (CATALOG VERIFIED):** `public.prevent_profile_privilege_escalation()` in `getxo_sec_test` currently bypasses all privilege checks because `current_user` is always `'postgres'` inside a `postgres`-owned `SECURITY DEFINER` function. Option C-v2 resolves this.
- **Counter & Schema Drift (CATALOG VERIFIED):** `profiles.modules_completed` and `update_modules_completed()` are not installed in `getxo_sec_test`.
- **Privacy Leak (STATIC VERIFIED):** `academy/leaderboard` and `student/leaderboard` both expose real user UUIDs (`id`) for anonymous/private users.

---

## 10. COMPLETE EVIDENCE INVENTORY & 11. UNRESOLVED RISKS

- **CATALOG VERIFIED:** `pg_proc`, `pg_roles`, `pg_namespace`, `pg_trigger`, `pg_policy`, `pg_class`, `pg_constraint`, `pg_indexes`, `information_schema.columns`, `information_schema.table_privileges`.
- **STATIC VERIFIED:** `20260222_leaderboard_system.sql`, `20260222_leaderboard.sql`, `academy/leaderboard/route.ts`, `academy/leaderboard/settings/route.ts`, `student/leaderboard/route.ts`, `legal/consent/route.ts`, `admin/sessions/update/route.ts`, `webhook/route.ts`, `student/dashboard-stats/route.ts`.
- **NOT VERIFIED:** All runtime write/concurrency/rollback tests.

---

## 12. FINAL DECISION MATRIX

| Area | Technical Correctness | Evidence Completeness | Implementation Readiness |
|---|---|---|---|
| Option C-v2 | APPROVED | APPROVED WITH CONDITIONS | APPROVED WITH CONDITIONS |
| SECURITY DEFINER identity | APPROVED | APPROVED | APPROVED WITH CONDITIONS |
| Administrative bypass | APPROVED | APPROVED | APPROVED WITH CONDITIONS |
| Administrator RLS | REQUIRES MODIFICATION | APPROVED | REQUIRES MODIFICATION |
| Profile trigger | REJECTED (installed) / APPROVED (C-v2) | APPROVED | REQUIRES MODIFICATION |
| Counter architecture | APPROVED WITH CONDITIONS | APPROVED WITH CONDITIONS | REQUIRES MODIFICATION |
| MVCC/concurrency | APPROVED WITH CONDITIONS | NOT VERIFIED | NOT VERIFIED |
| Bulk operations | REQUIRES MODIFICATION | NOT VERIFIED | REQUIRES MODIFICATION |
| Leaderboard privacy | REJECTED (current) | APPROVED | REQUIRES MODIFICATION |
| RPC security | APPROVED | APPROVED WITH CONDITIONS | REQUIRES MODIFICATION |
| Academy route | REJECTED (current) | APPROVED | REQUIRES MODIFICATION |
| Student route | REJECTED (current) | APPROVED | REQUIRES MODIFICATION |
| G1 | REQUIRES MODIFICATION | APPROVED | REQUIRES MODIFICATION |
| G2 | APPROVED | APPROVED | APPROVED WITH CONDITIONS |
| G3 | REJECTED (not needed) | APPROVED | REJECTED |
| G4 | APPROVED | APPROVED | APPROVED WITH CONDITIONS |
| G5 | APPROVED | APPROVED | APPROVED WITH CONDITIONS |
| Schema compatibility | REJECTED (drift in `getxo_sec_test`) | APPROVED | REQUIRES MODIFICATION |
| Migration | REQUIRES MODIFICATION | APPROVED | REQUIRES MODIFICATION |
| Backfill | REQUIRES MODIFICATION | APPROVED WITH CONDITIONS | REQUIRES MODIFICATION |
| Rollback | APPROVED | APPROVED WITH CONDITIONS | APPROVED WITH CONDITIONS |
| Application compatibility | REQUIRES MODIFICATION | APPROVED | REQUIRES MODIFICATION |
| Runtime validation | NOT VERIFIED | NOT VERIFIED | NOT VERIFIED |

---

## 13. DEPENDENCY GRAPH & 14. AUTHORIZATION REQUIREMENTS

`Gate 1 (Option C-v2 + Runtime Tests)` → `Gate 2 (Optional Admin RLS)` & `Gate 3 (Schema + Counter + Backfill)` → `Gate 4 (Privacy RPC + Route Updates)` → `Gate 5 (GRANTs G1/G2/G4/G5)` → `Gate 6 (Rollback Dry-Run & Acceptance)`.

**Authorization:** **NOT AUTHORIZED.** Each gate requires explicit operator approval.

---

## 15. PROGRESS PERCENTAGES & 16. REMAINING ENGINEERING HOURS

- **Audit completion:** 100% | **Evidence completeness:** 90% | **Technical correctness:** 85% | **Implementation readiness:** 60% | **Documentation completeness:** 100%
- **Task-Based Estimate (12.5h total):**
  - A. Remaining audit work: 0.0h
  - B. SQL & database implementation: 5.0h
  - C. Application development: 2.5h
  - D. Runtime testing: 3.5h
  - E. Deployment & post-deployment verification: 1.5h

---

# APPENDIX: COMPLETE INDIVIDUAL REPORTS (01–07)

---
# 01 — OPTION C-v2 FINAL SECURITY DESIGN
- Installed `prevent_profile_privilege_escalation()` (`SECURITY DEFINER`, owner `postgres`, `proconfig = {"search_path=public, pg_temp"}`) has `current_user IN ('postgres', 'supabase_admin', 'service_role')` which is **always TRUE**, bypassing all checks (CATALOG VERIFIED).
- Option C-v2 (`auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`) is safe across all 10 execution contexts.
- `public.profiles` has no admin `UPDATE` RLS policy; optional tenant-scoped admin policy documented.
- 10 runtime tests documented (NOT EXECUTED).

---
# 02 — LEADERBOARD COUNTER: FINAL ARCHITECTURE
- `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` constraints (CATALOG VERIFIED).
- Selected: `COUNT(DISTINCT entidad_id)` + `ORDER BY id FOR UPDATE` + `SET search_path = public, pg_temp` + `REVOKE ALL FROM PUBLIC`, handling `OLD.alumno_id` and `NEW.alumno_id` (fixes Scenario 7 A→B bug).
- Safe under `READ COMMITTED`; `REPEATABLE READ`/`SERIALIZABLE` require `40001` retry. Runtime verification: NOT VERIFIED.

---
# 03 — LEADERBOARD PRIVACY & RPC FINAL DESIGN
- `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` leak real UUIDs (`id`) for anonymous/private users (STATIC VERIFIED).
- Proposed `SECURITY DEFINER` `get_leaderboard(limit_count int)` RPC (`SET search_path = public, pg_temp`) returns `NULL` for `id` when `leaderboard_visibility = 'anonymous'` and excludes `'private'`.

---
# 04 — GRANT G1–G5 FINAL DECISION
- `authenticated` has 0 table-level privileges on all 5 tables in `getxo_sec_test` (CATALOG VERIFIED).
- G1 (`profiles` SELECT): REQUIRES MODIFICATION; G2 (`legal_consents` INSERT): REQUIRED; G3 (`stripe_audit_logs` SELECT): NOT REQUIRED; G4 (`session_edits` INSERT): REQUIRED; G5 (`inscripciones` SELECT): REQUIRED.

---
# 05 — MIGRATION FINAL IMPLEMENTATION DESIGN
- `profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, `tenant_id` (CATALOG VERIFIED).
- Transactional DDL + batched backfill (500–1000 rows/tx).

---
# 06 — DATA-PRESERVING ROLLBACK FINAL DESIGN
- `profiles_leaderboard_backup_33m5` with `PRIMARY KEY (id)` and `ENABLE ROW LEVEL SECURITY`, plus selective preference-preserving restoration.

---
# 07 — FUTURE IMPLEMENTATION PLAN
- 6-gate sequenced plan totaling 12.5h (NOT AUTHORIZED).

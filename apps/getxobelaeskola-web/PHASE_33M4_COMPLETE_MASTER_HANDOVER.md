# PHASE 33M-4 — COMPLETE MASTER HANDOVER

**Phase:** 33M-4 (Final Security & Implementation Readiness Audit)
**Status:** COMPLETED (READ-ONLY)
**Authorization Status:** **NOT AUTHORIZED** (Awaiting explicit operator authorization)
**Environment Verified:**
- Container: `getxo-sec-test` (Up 41 hours)
- Database: `getxo_sec_test` (PostgreSQL 15.20, `127.0.0.1:54322`)
- Git Branch: `develop`
- Git HEAD: `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (unchanged)

---

## 8. EXECUTIVE SUMMARY

Phase 33M-4 conducted a strict read-only technical and catalog audit of `getxo_sec_test` and the `getxobelaeskola-web` repository.

**Key Findings:**
1. **Critical Active Vulnerability (CATALOG VERIFIED):** `public.prevent_profile_privilege_escalation()` in `getxo_sec_test` is `SECURITY DEFINER` owned by `postgres` and checks `current_user IN ('postgres', 'supabase_admin', 'service_role')`. Because `current_user` is always `'postgres'` inside a `postgres`-owned `SECURITY DEFINER` function, **all privilege escalation checks are currently bypassed** for every user. Option C-v2 (`session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL`) resolves this.
2. **Schema Drift (CATALOG VERIFIED):** `public.profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, and `tenant_id`. `update_modules_completed()` is not installed.
3. **Privacy Leak (STATIC VERIFIED):** Both `src/app/api/academy/leaderboard/route.ts` and `src/app/api/student/leaderboard/route.ts` expose real user UUIDs (`id`) for anonymous/private users.
4. **GRANT G1–G5 (CATALOG VERIFIED):** `authenticated` currently has 0 table-level privileges on `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, and `inscripciones`. G2, G4, and G5 are required; G3 is not required; G1 requires scoping/RPC replacement.
5. **Runtime Tests:** **NOT VERIFIED** (prohibited by Phase 33M-4 read-only boundary).

---

## 9. COMPLETE EVIDENCE INVENTORY

- **CATALOG VERIFIED:** `pg_proc`, `pg_roles`, `pg_namespace`, `pg_trigger`, `pg_policy`, `pg_class`, `pg_constraint`, `pg_indexes`, `information_schema.columns`, `information_schema.table_privileges` in `getxo_sec_test`.
- **STATIC VERIFIED:** `supabase/migrations/20260222_leaderboard_system.sql`, `supabase/migrations/20260222_leaderboard.sql`, `src/app/api/academy/leaderboard/route.ts`, `src/app/api/academy/leaderboard/settings/route.ts`, `src/app/api/student/leaderboard/route.ts`, `src/app/api/legal/consent/route.ts`, `src/app/api/admin/sessions/update/route.ts`, `src/app/api/webhook/route.ts`, `src/app/api/student/dashboard-stats/route.ts`.
- **NOT VERIFIED:** All runtime write tests (Option C-v2 trigger tests, MVCC concurrent `progreso_alumno` updates, backfill execution, rollback execution).

---

## 10. FINAL DECISION MATRIX

| Area | Technical Correctness | Implementation Readiness |
|---|---|---|
| Option C-v2 | APPROVED | APPROVED WITH CONDITIONS (requires runtime test) |
| SECURITY DEFINER identity | APPROVED | APPROVED WITH CONDITIONS (requires runtime test) |
| Administrative bypass | APPROVED | APPROVED WITH CONDITIONS (no admin UPDATE RLS on `profiles`) |
| Profile trigger | REJECTED (current installed version) / APPROVED (Option C-v2) | REQUIRES MODIFICATION |
| Leaderboard counter | APPROVED WITH CONDITIONS | REQUIRES MODIFICATION (fix `alumno_id` A->B, add `FOR UPDATE`) |
| MVCC/concurrency | APPROVED WITH CONDITIONS (`READ COMMITTED` + `FOR UPDATE`) | NOT VERIFIED (no runtime test) |
| Bulk operations | REQUIRES MODIFICATION | REQUIRES MODIFICATION |
| Leaderboard privacy | REJECTED (current UUID leak) | REQUIRES MODIFICATION |
| RPC/view design | APPROVED | REQUIRES MODIFICATION (replace `get_leaderboard` & direct `profiles` query) |
| G1 (`profiles` SELECT) | REQUIRES MODIFICATION | REQUIRES MODIFICATION |
| G2 (`legal_consents` INSERT) | APPROVED | APPROVED WITH CONDITIONS |
| G3 (`stripe_audit_logs` SELECT) | REJECTED (not needed) | REJECTED |
| G4 (`session_edits` INSERT) | APPROVED | APPROVED WITH CONDITIONS |
| G5 (`inscripciones` SELECT) | APPROVED | APPROVED WITH CONDITIONS |
| Migration | REQUIRES MODIFICATION | REQUIRES MODIFICATION |
| Schema compatibility | REJECTED (columns missing in `getxo_sec_test`) | REQUIRES MODIFICATION |
| Backfill | REQUIRES MODIFICATION (batching needed) | REQUIRES MODIFICATION |
| Rollback | APPROVED (new 33M-4 design) | APPROVED WITH CONDITIONS |
| Application compatibility | REQUIRES MODIFICATION | REQUIRES MODIFICATION |
| Runtime verification | NOT VERIFIED | NOT VERIFIED |

---

## 11. REMAINING BLOCKERS

1. **Runtime verification** of Option C-v2 and `update_modules_completed()` under `READ COMMITTED` concurrency.
2. **Schema drift** between `getxo_sec_test` and `20260222_leaderboard_system.sql`.
3. **Anonymous UUID leak** in `academy/leaderboard` and `student/leaderboard`.
4. **Missing admin UPDATE RLS policy** on `public.profiles` (if admins are expected to update profiles via `authenticated` client).

---

## 12. EXACT NEXT STEPS & 13. IMPLEMENTATION AUTHORIZATION REQUIREMENTS

Implementation remains **NOT AUTHORIZED**. Each of the following gates requires separate, explicit operator approval:
1. **Gate 1:** Deploy Option C-v2 (`prevent_profile_privilege_escalation()`) + run the 10 runtime tests.
2. **Gate 2:** Deploy corrected `20260222_leaderboard_system.sql` (schema + `update_modules_completed()` with `FOR UPDATE` + batched backfill).
3. **Gate 3:** Deploy privacy-safe `get_leaderboard` RPC + update `academy/leaderboard` and `student/leaderboard` routes.
4. **Gate 4:** Apply approved GRANTs (G2, G4, G5; scoped G1).

---

## 14. PROGRESS PERCENTAGES & 15. ESTIMATED REMAINING ENGINEERING HOURS

| Workstream | Audit Completion | Evidence Completeness | Technical Correctness | Implementation Readiness | Est. Remaining Impl Hours |
|---|---:|---:|---:|---:|---:|
| Option C-v2 | 100% | 90% | 95% | 70% | 1.5h |
| Counter/MVCC | 100% | 85% | 85% | 60% | 2.0h |
| Privacy/RPC | 100% | 95% | 90% | 55% | 2.5h |
| Effective RLS (G1–G5) | 100% | 95% | 90% | 75% | 1.0h |
| Migration | 100% | 90% | 75% | 50% | 1.5h |
| Rollback | 100% | 85% | 90% | 75% | 1.0h |
| Application compatibility | 100% | 90% | 70% | 50% | 2.0h |
| Final readiness | 100% | 90% | 85% | 60% | 1.5h (QA/Runtime) |
| **Total** | **100%** | **90%** | **85%** | **62%** | **13.0h** |

*(Assumptions: 13.0 engineering hours covers SQL authoring, migration/backfill execution, RPC/API updates, and full runtime test execution in `getxo_sec_test`.)*

---

# APPENDIX: COMPLETE INDIVIDUAL AUDIT REPORTS


---
# 01 — OPTION C-v2 FINAL SECURITY AUDIT

**Phase:** 33M-4 (Read-Only Security & Implementation Readiness Audit)
**Target:** `public.prevent_profile_privilege_escalation()` and `trg_prevent_profile_privilege_escalation`
**Environment:** `getxo-sec-test` / `getxo_sec_test` (PostgreSQL 15.20, `127.0.0.1:54322`, Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`)

## A1. SECURITY DEFINER Identity & Catalog Verification
- **Function:** `public.prevent_profile_privilege_escalation()` — Owner: `postgres`, `prosecdef = true`, `proconfig = {"search_path=public, pg_temp"}`, `proacl = NULL` (CATALOG VERIFIED).
- **Trigger:** `trg_prevent_profile_privilege_escalation` on `public.profiles` — `tgenabled = 'O'`, `BEFORE UPDATE FOR EACH ROW` (CATALOG VERIFIED).
- **Critical Vulnerability Confirmed (CATALOG VERIFIED):** `current_user IN ('postgres', 'supabase_admin', 'service_role')` is **always TRUE** inside a `postgres`-owned `SECURITY DEFINER` function, bypassing all privilege escalation checks.

## A2. Bypass Verification (Option C-v2)
`auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)`
- Cannot be satisfied by `authenticated`, `anon`, `authenticator`, malformed JWTs, or pooled connections.

## A3. Administrative Privilege Escalation & RLS Interaction
- `public.profiles` has RLS enabled with `Actualizar perfil propio` (`auth.uid() = id`). No admin `UPDATE` RLS policy exists (CATALOG VERIFIED).

## A4. Trigger Integrity
- No recursion; `SET search_path TO 'public', 'pg_temp'` enforced.

## A5. Required Future Runtime Tests (NOT EXECUTED)
All 10 runtime tests documented in `01_OPTION_C_V2_FINAL_SECURITY_AUDIT.md`.

---
# 02 — LEADERBOARD COUNTER: MVCC AND CONCURRENCY AUDIT

- **Schema (CATALOG VERIFIED):** `progreso_alumno` has `UNIQUE (alumno_id, tipo_entidad, entidad_id)` and `NOT NULL` on `alumno_id`, `tipo_entidad`, `entidad_id`, `estado`. `COUNT(DISTINCT entidad_id)` and `COUNT(*)` are identical. `profiles.modules_completed` is not yet installed.
- **MVCC (INFERRED):** `ORDER BY id FOR UPDATE` + `READ COMMITTED` is safe; `REPEATABLE READ` risks `40001` serialization failures.
- **18 Scenarios:** Scenario 7 (`alumno_id` A -> B) is a confirmed bug in `20260222_leaderboard_system.sql` (STATIC VERIFIED).
- **Runtime Verification:** NOT VERIFIED.

---
# 03 — LEADERBOARD PRIVACY AND RPC SECURITY AUDIT

- **Privacy Leak (STATIC VERIFIED):** `src/app/api/academy/leaderboard/route.ts` and `src/app/api/student/leaderboard/route.ts` both expose real user UUIDs (`id`) for anonymous/private users.
- **Recommendation:** Replace both with a `SECURITY DEFINER` RPC (`SET search_path = public, pg_temp`) that omits real UUIDs for anonymous users and filters out `private` users.

---
# 04 — GRANT G1–G5 AND EFFECTIVE RLS AUDIT

- **Catalog (CATALOG VERIFIED):** `authenticated` has 0 table-level privileges on `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, `inscripciones`.
- **Decisions:** G1 (`profiles` SELECT): REQUIRES MODIFICATION; G2 (`legal_consents` INSERT): REQUIRED; G3 (`stripe_audit_logs` SELECT): NOT REQUIRED; G4 (`session_edits` INSERT): REQUIRED; G5 (`inscripciones` SELECT): REQUIRED.

---
# 05 — MIGRATION AND SCHEMA DRIFT SAFETY AUDIT

- **Schema Drift (CATALOG VERIFIED):** `profiles` in `getxo_sec_test` is missing `modules_completed`, `leaderboard_visibility`, `current_streak`, `tenant_id`.
- **Verdict:** `20260222_leaderboard_system.sql` REQUIRES MODIFICATION (fix `alumno_id` A->B, add `FOR UPDATE`, batch backfill).

---
# 06 — DATA-PRESERVING ROLLBACK DESIGN

- **Verdict:** Replace Phase 33M-3 `CREATE TABLE IF NOT EXISTS` backup with transactional `profiles_leaderboard_backup_33m4` (with PK + RLS enabled) and selective preference-preserving restoration.

---
# 07 — APPLICATION COMPATIBILITY AUDIT

- **Verdict (STATIC VERIFIED):** `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` REQUIRE MODIFICATION to use the privacy-safe RPC.

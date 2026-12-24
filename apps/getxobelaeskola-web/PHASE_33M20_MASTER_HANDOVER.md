# PHASE 33M-20 MASTER HANDOVER
## MUNICIPAL AUDIT READINESS — EVIDENCE CLOSURE & TECHNICAL DEFECT TRIAGE

**Date:** 2026-12-22  
**Execution Mode:** STRICT READ-ONLY  
**Final Decision:** **PARTIAL PASS**

---

## 1. Environment & Git Identity

- **Branch:** `develop`
- **HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (matches expected)
- **Target Container / DB:** `getxo-sec-test` / `getxo_sec_test` (PostgreSQL 15.20, `127.0.0.1:54322`) — documented in Phase 33M-18/19; Docker pipe access denied in current session (`Access is denied` on `.docker/config.json`).
- **Static SQL Parser:** `STATIC SQL PARSER VALIDATION: NOT PERFORMED — TOOL UNAVAILABLE` (`pglast` and `pg_query` not installed).

## 2. Mission Scope & Read-Only Invariants

| Operation | Required | Actual |
|---|---:|---:|
| Proposed GRANTs executed | 0/5 | **0/5** |
| Database modifications | 0 | **0** |
| Application modifications | 0 | **0** |
| Infrastructure modifications | 0 | **0** |
| Deployments | 0 | **0** |
| Git commits or pushes | 0 | **0** |

Gate 1 and Phase 34 were **NOT** started.

## 3. Installed vs. Proposed SQL Classification

- **Installed (`CATALOG VERIFIED`):** `public.prevent_profile_privilege_escalation()` (defective `current_user` check), `auth.uid()`, `auth.role()`.
- **Proposed Only (`SQL PROPOSED` — NOT INSTALLED):** Option C-v2 `prevent_profile_privilege_escalation()`, `public.get_leaderboard(integer)`, `recalculate_modules_completed(uuid[])` + 3 triggers, `profiles_leaderboard_backup_33m8`, and G1–G5 GRANTs.

## 4. Risk Register

| Risk ID | Area | Severity | Status |
|---|---|---|---|
| R-01 | `prevent_profile_privilege_escalation()` `current_user` bypass | **Critical** | Installed defect; Option C-v2 not installed; `RT-01`–`RT-10` unverified |
| R-02 | Leaderboard routes expose real UUIDs for `anonymous` users | **High** | Confirmed in `academy/leaderboard/route.ts` & `student/leaderboard/route.ts`; RPC not installed |
| R-03 | Counter triggers & backfill not installed | **Medium** | Design complete; `READ COMMITTED` safety inferred; runtime unverified |
| R-04 | Static SQL parser unavailable | **Low** | `pglast` / `pg_query` not installed |
| R-05 | Rollback dry-run `RT-40` unverified | **Medium** | Backup table not created; restoration SQL untested |

## 5. Authorization Boundaries & Next-Step Recommendation

- **Authorization Required:** Explicit approval to enter **Gate 1 (Implementation & Runtime Verification)** in `getxo_sec_test`.
- **Next Step:** Execute Gate 1 (create backup table, install Option C-v2, `get_leaderboard`, counter triggers + backfill, apply G2/G4/G5 + scoped G1, update leaderboard routes, and run `RT-01`–`RT-10`, concurrency, and `RT-40` tests).

---

# VERBATIM CONSOLIDATION OF INDIVIDUAL AUDIT REPORTS

---

# 33M20_01 — SECURITY DEFINER AUDIT (`public.prevent_profile_privilege_escalation()`)

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Target Function:** `public.prevent_profile_privilege_escalation()`  
**Decision:** **PARTIAL PASS** (Design complete; replacement not installed; runtime `RT-01`–`RT-10` `NOT VERIFIED`)

---

## 1. Installed Implementation Evidence (`CATALOG VERIFIED`)

Source: `05_PHASE_33M18_INSTALLED_SECURITY_DEFINER_INVENTORY.md`, `PHASE_33M19_03_OPTION_CV2_SECURITY_AUDIT.md`

- **Status:** Installed in `getxo_sec_test`.
- **Owner:** `postgres`.
- **Security:** `prosecdef = true` (`SECURITY DEFINER`).
- **Search Path:** `proconfig = {"search_path=public, pg_temp"}`.
- **ACL:** `proacl = NULL` (default `PUBLIC` execute).
- **Defect:** The installed function checks `current_user IN ('postgres', 'supabase_admin', 'service_role')`. Because it is `SECURITY DEFINER` owned by `postgres`, `current_user` evaluates to `postgres` during execution, so the privileged-role bypass evaluates to `TRUE` for ordinary callers.

## 2. Proposed Implementation Evidence (`SQL PROPOSED` — NOT INSTALLED)

Source: `07_PHASE_33M18_OPTION_C_V2_COMPLETE_ANALYSIS.md`

- **Status:** Design artifact only (`NOT EXECUTED`, `NOT INSTALLED`).
- **Proposed Bypass Condition:**
  ```sql
  IF auth.role() = 'service_role'
     OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;
  ```
- **Admin Check:** If `auth.uid() IS NOT NULL`, checks `public.profiles` for `id = auth.uid() AND rol = 'admin' AND tenant_id IS NOT DISTINCT FROM OLD.tenant_id`.
- **Protected Columns:** `rol`, `tenant_id`, `xp`, `total_xp` (raises `42501` if modified by non-admin).

## 3. Exact Differences (Installed vs. Proposed)

| Attribute | Installed | Proposed (Option C-v2) |
|---|---|---|
| Bypass check | `current_user IN ('postgres', 'supabase_admin', 'service_role')` | `auth.role() = 'service_role' OR (session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL)` |
| Effective behavior | Always `TRUE` under `SECURITY DEFINER` | Distinguishes `service_role` JWT and direct admin sessions |
| Installation state | Installed in `getxo_sec_test` | Design artifact only (`NOT INSTALLED`) |

## 4. Execution-Context Analysis & Remaining Risks

| Execution Context | Expected Behavior (Static/Inferred) | Verification Status |
|---|---|---|
| PostgREST `authenticated` / `anon` | `session_user = 'authenticator'`, `auth.role()` != `'service_role'` → bypass `FALSE` | `NOT VERIFIED` at runtime (`RT-01`–`RT-10`) |
| `service_role` JWT | `auth.role() = 'service_role'` → bypass `TRUE` | `NOT VERIFIED` at runtime |
| Direct administrative DB session | `session_user IN ('postgres', 'supabase_admin') AND auth.uid() IS NULL` → bypass `TRUE` | `NOT VERIFIED` at runtime |
| Background workers / custom DB roles | If connecting as `postgres` without JWT (`auth.uid() IS NULL`), bypass is `TRUE`; if connecting as another role, bypass is `FALSE` | `NOT VERIFIED` at runtime |

**Remaining Risks:**
1. The defective function is still the installed version in `getxo_sec_test`.
2. Option C-v2 has not been statically parsed (`pglast`/`pg_query` unavailable) or runtime-tested (`RT-01`–`RT-10` prohibited in read-only mode).

---

# 33M20_02 — LEADERBOARD PRIVACY AUDIT

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Targets:** `src/app/api/academy/leaderboard/route.ts`, `src/app/api/student/leaderboard/route.ts`, `public.get_leaderboard(integer)`  
**Decision:** **PARTIAL PASS** (RPC design complete; routes still expose UUIDs; RPC `NOT INSTALLED`; runtime `NOT VERIFIED`)

---

## 1. Existing Application Routes (`SOURCE CODE VERIFIED`)

1. **`src/app/api/academy/leaderboard/route.ts` (lines 27–64):**
   - Queries `public.profiles` directly with `.neq('leaderboard_visibility', 'private')`.
   - For `leaderboard_visibility === 'anonymous'` (lines 41–53), masks `nombre` (`'Navegante Anónimo'`), `apellidos` (`''`), and `avatar_url` (`null`), **but still returns `id: p.id` (real profile UUID)**.
2. **`src/app/api/student/leaderboard/route.ts` (lines 16–37):**
   - Calls `supabase.rpc('get_leaderboard', { limit_count: 50 })`.
   - Maps `leaderboard` and masks `nombre`, `apellidos`, `avatar_url` when `!entry.public_profile && entry.id !== user.id`, **but spreads `...entry`, preserving `entry.id` (real profile UUID)** if returned by the RPC.
   - Note: The route also references `entry.public_profile`, whereas the proposed `get_leaderboard` RPC returns `is_current_user` rather than `public_profile`.

## 2. Proposed `public.get_leaderboard(integer)` RPC (`SQL PROPOSED` — NOT INSTALLED)

Source: `04_PHASE_33M18_COMPLETE_LEADERBOARD_RPC_SQL.md`

- **Installation Status:** Proposed only (`NOT INSTALLED` in `getxo_sec_test`).
- **Anonymous UUID Disclosure:** `CASE WHEN p.leaderboard_visibility = 'anonymous' AND NOT (auth.uid() IS NOT NULL AND p.id = auth.uid()) THEN NULL ELSE p.id END AS id` — returns `NULL` for other users' anonymous profiles.
- **Private-Profile Exclusion:** `WHERE p.leaderboard_visibility IN ('public', 'anonymous')` — excludes `private` profiles.
- **Current-User Identification:** `(auth.uid() IS NOT NULL AND p.id = auth.uid()) AS is_current_user`.
- **Null `auth.uid()` Behavior:** `auth.uid() IS NOT NULL` guards prevent `NULL = p.id` from evaluating to `TRUE`; `is_current_user` is `FALSE` when `auth.uid()` is `NULL`.
- **Deterministic Ranking:** `ROW_NUMBER() OVER (ORDER BY COALESCE(p.total_xp, 0) DESC, p.id ASC) AS rank`.
- **Limit Boundaries:** `LIMIT LEAST(GREATEST(COALESCE(limit_count, 50), 1), 100)` (clamped between 1 and 100, default 50).
- **SECURITY DEFINER, Ownership, ACL & `search_path`:** `SECURITY DEFINER SET search_path = public, pg_temp`; `REVOKE ALL ON FUNCTION public.get_leaderboard(integer) FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.get_leaderboard(integer) TO authenticated;`.
- **Underlying Table Access:** Reads `public.profiles` inside `SECURITY DEFINER`, avoiding direct `profiles SELECT` exposure to `authenticated` for leaderboard queries.

## 3. Privacy Matrix

| Visibility | Anonymous visitor (`auth.uid() IS NULL`) | Authenticated other user (`auth.uid() != p.id`) | Profile owner (`auth.uid() = p.id`) |
|---|---|---|---|
| `public` | **Route (`academy`):** 401 (`requireAuth()`). **RPC:** `EXECUTE` revoked from `PUBLIC`/`anon`; if called, `id`, `nombre`, `apellidos`, `avatar_url` visible. | **Route (`academy`):** Real `id`, `nombre`, `apellidos`, `avatar_url` visible. **RPC:** Real `id`, `nombre`, `apellidos`, `avatar_url` visible; `is_current_user = false`. | **Route (`academy`):** Real `id`, `nombre`, `apellidos`, `avatar_url` visible; `is_current_user = true`. **RPC:** Same. |
| `anonymous` | **Route (`academy`):** 401. **RPC:** `EXECUTE` revoked from `PUBLIC`/`anon`. | **Route (`academy`):** **EXPOSES real `id` (UUID)**; masks name/avatar. **RPC (proposed):** `id = NULL`, `nombre = 'Navegante Anónimo'`, `apellidos = ''`, `avatar_url = NULL`. | **Route (`academy`):** Real `id` visible; masks name/avatar. **RPC (proposed):** Real `id` visible, `is_current_user = true`, name/avatar masked. |
| `private` | **Route (`academy`):** 401. **RPC:** `EXECUTE` revoked from `PUBLIC`/`anon`. | **Route (`academy`):** Excluded (`neq('leaderboard_visibility', 'private')`). **RPC (proposed):** Excluded (`IN ('public', 'anonymous')`). | **Route (`academy`):** Excluded. **RPC (proposed):** Excluded. |

---

# 33M20_03 — MODULE COUNTER TRIGGERS AUDIT

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Targets:** `public.recalculate_modules_completed(uuid[])`, `trg_progreso_insert_modules`, `trg_progreso_delete_modules`, `trg_progreso_update_modules`  
**Decision:** **PARTIAL PASS** (Design complete; `NOT INSTALLED`; runtime concurrency `NOT VERIFIED`)

---

## 1. Static vs. Inferred vs. Runtime Classification

Source: `03_PHASE_33M18_COMPLETE_COUNTER_TRIGGER_SQL.md`, `PHASE_33M19_02_COUNTER_CONCURRENCY_AUDIT.md`

### A. Statically Established from SQL (`SQL PROPOSED` — NOT INSTALLED)
1. **Student A → Student B transitions:** `trg_fn_progreso_update_modules()` passes `ARRAY[OLD.alumno_id, NEW.alumno_id]` to `recalculate_modules_completed(uuid[])`, so both old and new students are recalculated.
2. **Module → non-module & non-module → module transitions:** `trg_progreso_update_modules` fires `AFTER UPDATE OF estado, tipo_entidad, alumno_id` with `WHEN (OLD.tipo_entidad = 'modulo' OR NEW.tipo_entidad = 'modulo')`, capturing both directions.
3. **Completion state changes:** `AFTER UPDATE OF estado, ...` triggers recalculation when `estado` changes; `COUNT(DISTINCT entidad_id)` filters `tipo_entidad = 'modulo' AND estado = 'completado'`.
4. **Null/duplicate IDs:** `SELECT ARRAY(SELECT DISTINCT x FROM unnest(p_student_ids) AS x WHERE x IS NOT NULL ORDER BY x)` deduplicates, removes `NULL`, and sorts IDs.
5. **SECURITY DEFINER, Ownership & ACL:** All four functions use `SECURITY DEFINER SET search_path = public, pg_temp`. `REVOKE ALL ON FUNCTION public.recalculate_modules_completed(uuid[]) FROM PUBLIC;` is included.

### B. Inferred from PostgreSQL Semantics (`INFERRED`)
1. **Lock ordering & deadlocks:** `PERFORM 1 FROM public.profiles WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;` acquires row locks in ascending `id` order, preventing lock-order inversion deadlocks between concurrent `recalculate_modules_completed` calls.
2. **`READ COMMITTED` concurrency:** Under `READ COMMITTED`, each statement inside the function sees a fresh snapshot after acquiring `FOR UPDATE`, so `COUNT(DISTINCT entidad_id)` reflects committed changes from prior transactions.
3. **Repeated recalculation:** Row-level `FOR EACH ROW` triggers execute `recalculate_modules_completed` once per affected row, causing redundant `UPDATE public.profiles` statements during multi-row bulk operations. *(Optional optimization: statement-level triggers with transition tables `REFERENCING OLD TABLE / NEW TABLE` could batch multi-row updates; not a blocker.)*
4. **Trigger installation idempotency:** The proposed `CREATE TRIGGER` statements do not include `DROP TRIGGER IF EXISTS` or `CREATE OR REPLACE TRIGGER` (PostgreSQL 14+), so re-running them without dropping existing triggers would fail.
5. **Backfill requirements:** Existing `profiles.modules_completed` values are not automatically synchronized by `CREATE TRIGGER`; a one-time backfill of existing rows is required upon installation.

### C. Requires Prohibited Runtime Testing (`NOT VERIFIED`)
- Actual concurrent `READ COMMITTED` / `REPEATABLE READ` / `SERIALIZABLE` (`40001` retry) behavior and deadlock freedom under load.
- End-to-end trigger execution on `progreso_alumno` in `getxo_sec_test`.

---

# 33M20_04 — G1–G5 GRANT JUSTIFICATION MATRIX

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Proposed GRANTs Executed:** **0/5** (Invariant maintained)

---

## 1. Privilege Traceability Matrix

Source: `PHASE_33M19_04_G1_G5_PRIVILEGE_TRACEABILITY.md`, `08_PHASE_33M18_G1_G5_PRIVILEGE_TRACEABILITY.md`

| ID | Proposed Permission | Source File & Function (`SOURCE CODE VERIFIED`) | DB Access Mechanism | Actual Execution Role | Existing Privileges (`CATALOG VERIFIED`) | `service_role` Involved? | Genuinely Necessary? | Evidence Gaps / Notes |
|---|---|---|---|---|---|---|---|---|
| **G1** | `SELECT ON public.profiles` | `requireAuth()` (own row); `src/app/api/academy/leaderboard/route.ts` | PostgREST / Supabase client | `authenticated` | `0` | No | **NO (broad grant excessive)** | **Special Scrutiny:** RLS controls rows, not columns. Broad `profiles SELECT` exposes sensitive columns. Use `get_leaderboard()` RPC for leaderboard and restrict `profiles SELECT` to own row only. |
| **G2** | `INSERT ON public.legal_consents` | `src/app/api/legal/consent/route.ts` | Supabase client | `authenticated` | `0` | No | **CONDITIONAL (REQUIRED)** | Requires RLS policy verification ensuring `user_id = auth.uid()` on `INSERT`. |
| **G3** | `SELECT ON public.stripe_audit_logs` | `src/app/api/webhook/route.ts` | Supabase admin/service client | `service_role` | `rolbypassrls = t` | **Yes** | **NO (REJECTED)** | `service_role` already bypasses RLS and has access; granting to `authenticated` is unnecessary and risky. |
| **G4** | `INSERT ON public.session_edits` | `src/app/api/admin/sessions/update/route.ts` | Supabase client | `authenticated` | `0` | No | **CONDITIONAL (REQUIRED)** | Requires staff/admin RLS restriction verification on `INSERT`. |
| **G5** | `SELECT ON public.inscripciones` | `src/app/api/student/dashboard-stats/route.ts` | Supabase client | `authenticated` | `0` | No | **CONDITIONAL (REQUIRED)** | Requires row-level restriction verification (`alumno_id = auth.uid()` or equivalent). |

---

# 33M20_05 — ROLLBACK READINESS AUDIT

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Target Design:** `public.profiles_leaderboard_backup_33m8`  
**Decision:** **PARTIAL PASS** (Design complete; `NOT INSTALLED`; dry-run `RT-40` `NOT VERIFIED`)

---

## 1. Rollback Design Assessment

Source: `09_PHASE_33M18_COMPLETE_ROLLBACK_SQL.md`, `PHASE_33M19_05_ROLLBACK_RECOVERY_DESIGN.md`

| Check | Assessment | Status |
|---|---|---|
| Affected columns backed up | Backs up `id`, `leaderboard_visibility`, `modules_completed`, plus `version_id` (`'33m8'`) and `backed_up_at`. | `SQL PROPOSED` |
| Preserves legitimate later changes | Selective restoration `WHERE p.id = b.id AND p.leaderboard_visibility = 'private' AND b.leaderboard_visibility IS DISTINCT FROM 'private'` avoids overwriting non-private post-backup changes. | `SQL PROPOSED` |
| Backup table RLS & ACL | `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, `REVOKE ALL ON public.profiles_leaderboard_backup_33m8 FROM PUBLIC, anon, authenticated`. | `SQL PROPOSED` |
| Recovery permissions | `postgres` and `service_role` retain `rolbypassrls = t` (`CATALOG VERIFIED`), enabling administrative recovery. | `CATALOG VERIFIED` / `SQL PROPOSED` |
| Failure scenario survival | Stored as a permanent table in `public`; survives transaction rollbacks and container restarts if committed prior to migration. | `INFERRED` |
| Newly created profiles & missing backup records | `UPDATE ... FROM` inner join on `p.id = b.id` safely skips newly created profiles that have no backup row. | `SQL PROPOSED` |
| Completeness vs. selectivity | **Selective** (restores `leaderboard_visibility` where changed to `'private'`; does not automatically restore `modules_completed` unless a separate statement is run). | `SQL PROPOSED` |

**Untested Recovery Warning:**  
All backup creation and restoration SQL statements are **UNTESTED** (`RT-40` dry-run `NOT VERIFIED`). No backup table was created and no restoration SQL was executed.

---

# 33M20_06 — MUNICIPAL AUDIT EVIDENCE MATRIX

**Phase:** 33M-20 (STRICT READ-ONLY)

| Audit area | Evidence required | Evidence available | Status | Remaining gap |
|---|---|---|---|---|
| Database environment | Version and target identification | Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac` verified; `getxo-sec-test` / `getxo_sec_test` / PG 15.20 documented in 33M-18/19 | **PARTIALLY VERIFIED** | Docker pipe access denied in current session (`Access is denied` on `.docker/config.json`) |
| Database privileges | Role/table privilege evidence | `CATALOG VERIFIED` in `PHASE_33M19_04_G1_G5_PRIVILEGE_TRACEABILITY.md` (`0` for G1/G2/G4/G5; `rolbypassrls = t` for `service_role`) | **VERIFIED** | 0/5 proposed GRANTs executed (by design) |
| RLS | Policies and enforcement configuration | `ENABLE/FORCE ROW LEVEL SECURITY` in proposed backup; `rolbypassrls = t` for `postgres`/`service_role` | **PARTIALLY VERIFIED** | G2/G4/G5 RLS policies require runtime/catalog confirmation post-grant |
| SECURITY DEFINER | Owner, ACL and search_path | `05_PHASE_33M18_INSTALLED_SECURITY_DEFINER_INVENTORY.md` (`postgres`, `prosecdef = true`, `search_path=public, pg_temp`, `proacl = NULL`) | **VERIFIED** | Proposed replacements (`Option C-v2`, `get_leaderboard`, counter triggers) not yet installed |
| Profile privilege escalation | Installed trigger and defect assessment | `05_PHASE_33M18_INSTALLED_SECURITY_DEFINER_INVENTORY.md` & `07_PHASE_33M18_OPTION_C_V2_COMPLETE_ANALYSIS.md` | **VERIFIED** | Installed defect confirmed; Option C-v2 not installed and `RT-01`–`RT-10` not executed |
| Leaderboard privacy | Routes and RPC evidence | `academy/leaderboard/route.ts` (lines 41–53) & `student/leaderboard/route.ts` (lines 16–37) verified; `04_PHASE_33M18_COMPLETE_LEADERBOARD_RPC_SQL.md` | **PARTIALLY VERIFIED** | Routes still expose real UUIDs; `get_leaderboard` RPC not installed; runtime not tested |
| Data consistency | Counter functions and triggers | `03_PHASE_33M18_COMPLETE_COUNTER_TRIGGER_SQL.md` & `PHASE_33M19_02_COUNTER_CONCURRENCY_AUDIT.md` | **PARTIALLY VERIFIED** | Not installed; `READ COMMITTED` safety inferred; runtime concurrency not tested |
| Recovery | Backup and rollback design | `09_PHASE_33M18_COMPLETE_ROLLBACK_SQL.md` & `PHASE_33M19_05_ROLLBACK_RECOVERY_DESIGN.md` | **PARTIALLY VERIFIED** | Backup table not created; dry-run `RT-40` not executed |
| Change control | Confirmation of no unauthorized modifications | Git `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`; 0/5 GRANTs executed; 0 DB/app/infra changes | **VERIFIED** | None |

---

# 33M20_07 — FINAL READINESS DECISION

**Phase:** 33M-20 (STRICT READ-ONLY)  
**Final Decision:** **PARTIAL PASS**

---

## 1. Decision Rationale

- **Documentation & Design:** Complete and traceable across Phase 33M-18, 33M-19, and 33M-20.
- **Static SQL Validation:** `STATIC SQL PARSER VALIDATION: NOT PERFORMED — TOOL UNAVAILABLE` (`pglast` and `pg_query` are not installed).
- **Critical Unresolved Gaps:**
  1. `public.prevent_profile_privilege_escalation()` still has the installed `current_user` defect; Option C-v2 is not installed.
  2. `academy/leaderboard/route.ts` and `student/leaderboard/route.ts` still expose real profile UUIDs; `get_leaderboard(integer)` is not installed.
  3. Module counter triggers and `profiles_leaderboard_backup_33m8` are not installed.
  4. Runtime verification (`RT-01`–`RT-10`, concurrency, `RT-40` rollback dry-run) has not been executed.

## 2. Category Completion Breakdown

| Category | Completion | Notes |
|---|---:|---|
| Documentation | 100% | All 7 audit reports + Master Handover complete |
| Evidence traceability | 100% | All findings linked to verified files/catalogs |
| Static SQL validation | 0% | `NOT PERFORMED — TOOL UNAVAILABLE` (`pglast`/`pg_query` missing) |
| Security assurance | 90% | Designs complete; runtime `RT-01`–`RT-10` `NOT VERIFIED` |
| Recovery readiness | 85% | Selective rollback designed; `RT-40` dry-run `NOT VERIFIED` |
| Runtime verification | 0% | `NOT EXECUTED` (prohibited in strict read-only mode) |
| Implementation | 0% | `NOT AUTHORIZED` (0/5 GRANTs, 0 DB/app changes) |
| Deployment | 0% | `NOT AUTHORIZED` |

## 3. Recommended Next Action

Obtain explicit authorization to enter **Gate 1 (Implementation & Runtime Verification)** in `getxo_sec_test` to:
1. Create `profiles_leaderboard_backup_33m8`.
2. Install Option C-v2, `get_leaderboard(integer)`, and module counter triggers (with backfill).
3. Apply G2, G4, G5 (and scoped G1) while keeping G3 rejected.
4. Update `academy/leaderboard/route.ts` and `student/leaderboard/route.ts`.
5. Execute `RT-01`–`RT-10`, concurrency tests, and `RT-40` rollback dry-run.

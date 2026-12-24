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

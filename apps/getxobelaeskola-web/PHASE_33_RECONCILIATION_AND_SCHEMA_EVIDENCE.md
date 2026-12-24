# PHASE 33 — RECONCILIATION AND SCHEMA EVIDENCE

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Branch / HEAD:** `develop` (`ec62ecd268ecbaade42fe37dd5355448c4b80cac`)  
**Date:** 2026-12-22

## 1. Contradiction Resolution: `profiles.tenant_id`
- **Live `public.profiles` columns:** `id`, `nombre`, `apellidos`, `telefono`, `avatar_url`, `rol`, `created_at`, `updated_at`, `xp`, `total_xp` (`tenant_id` does **NOT** exist in `getxo_sec_test`).
- **Live `prevent_profile_privilege_escalation()`:** References `OLD.tenant_id` and `NEW.tenant_id`.
- **Impact:** `SELECT` on `profiles` is unaffected, but any `UPDATE` on `public.profiles` by a non-service-role user will fail at runtime with `record "new" has no field "tenant_id"`.

## 2. Historical Evidence Reconciliation
| Previous Claim | Previous Source | Current Evidence | Result |
|---|---|---|---|
| `profiles` has `id..total_xp` | `PHASE_33_FINAL_PROFILES_COLUMN_SECURITY.md` | Confirmed by `\d public.profiles` | **CONFIRMED** |
| `prevent_profile_privilege_escalation()` protects `rol, tenant_id, xp, total_xp` | `PHASE_33_COMPLETE_HANDOVER.md` | Function references `tenant_id`, which is missing from `profiles` | **PARTIALLY CONFIRMED** |
| `authenticated` has 0 grants on all 5 tables | `PHASE_33_EFFECTIVE_PRIVILEGES_AND_ROLLBACK.md` | Confirmed by `information_schema.role_table_grants` | **CONFIRMED** |

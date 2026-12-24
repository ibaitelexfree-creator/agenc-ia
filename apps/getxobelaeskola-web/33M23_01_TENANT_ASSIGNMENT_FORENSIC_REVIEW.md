# 33M23_01 — TENANT ASSIGNMENT FORENSIC REVIEW

**Phase:** 33M-23 (STRICT READ-ONLY)

## 1. Findings (`CATALOG VERIFIED` in `getxo_sec_test`)
1. **`public.tenants`:** Does **not** exist (`to_regclass('public.tenants') IS NULL`).
2. **`get_tenant_id()` / `get_current_user_tenant_id()`:** Do **not** exist.
3. **`auth.users.raw_app_meta_data`:** Does **not** exist in `getxo_sec_test`'s minimal `auth.users` table.
4. **All-Zero UUID (`00000000-0000-0000-0000-000000000000`):** Not a real tenant record; used as a synthetic fallback default in `20250224000000_multitenancy_enforcement.sql`, whereas `20260222000000_multi_tenancy.sql` uses `'e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8'` (`Getxo Bela Eskola`).
5. **Cross-Tenant Risk:** Currently, no RLS policies on `public.profiles` reference `tenant_id`. Assigning a uniform default UUID to existing profiles in `getxo_sec_test` does not create cross-tenant exposure today, **but** multi-tenancy isolation is **not active** until `public.tenants`, `get_tenant_id()`, and tenant-scoped RLS policies are installed.

## 2. Recommendation
- For `getxo_sec_test` prerequisite readiness, `tenant_id uuid NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000'::uuid` is safe as a structural placeholder for Option C-v2 (`tenant_id IS NOT DISTINCT FROM OLD.tenant_id`).
- Do **not** enable tenant-based RLS policies until `public.tenants` and `get_tenant_id()` are provisioned.

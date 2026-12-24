# Phase 33M-27 Implementation Report

## 1. Database Migration
- **File**: `supabase/migrations/20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql`
- **Applied to**: `getxo_sec_test` in `getxo-sec-test` (`ON_ERROR_STOP=1`, exit code 0).
- **Changes**:
  - Created `public.tenants` with RLS enabled and seeded canonical default tenant `e7f8e7f8-e7f8-e7f8-e7f8-e7f8e7f8e7f8` (`Getxo Bela Eskola`, `getxobelaeskola`).
  - Added `profiles_tenant_id_fkey` foreign key to `public.tenants(id)`.
  - Created `public.get_current_user_tenant_id()` (`SECURITY DEFINER`, `STABLE`, `SET search_path TO 'public', 'pg_temp'`, `REVOKE ALL FROM PUBLIC`, `GRANT EXECUTE TO authenticated`).
  - Added `tenant_id` + index + RLS on 16 core tenant-scoped tables.
  - Replaced `profiles`, `inscripciones`, `progreso_alumno`, `horas_navegacion` RLS policies with tenant-scoped policies including `WITH CHECK` on `UPDATE`/`INSERT`.
  - Updated `public.get_leaderboard(integer)` to enforce `p.tenant_id = public.get_current_user_tenant_id()`.

## 2. Application Code & Tests
- `src/app/api/academy/leaderboard/route.ts`: Changed `.neq('leaderboard_visibility', 'private')` to `.in('leaderboard_visibility', ['public', 'anonymous'])` and added fail-closed JS filter.
- `src/app/api/student/leaderboard/route.ts`: Removed `any` types (`LeaderboardEntry` interface, `unknown` catch), enforced fail-closed visibility filter (`'public'`, `'anonymous'`, or `entry.id === user.id`).
- `src/app/api/academy/leaderboard/route.test.ts` & `src/app/api/student/leaderboard/route.test.ts`: Added `private`, `null`, and `unknown` visibility test cases.

# PHASE 29 — MISSION 08 RUNTIME TEST RESULTS

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** **FAIL (Setup)** / **BLOCKED**

## 1. Execution Summary
Executed `supabase/tests/mission08_rls_and_rpc_security.sql` inside `BEGIN ... ROLLBACK`:
- `INSERT INTO auth.users` — **PASS** (`raw_user_meta_data` resolved).
- `INSERT INTO public.profiles (id, email, nombre, rol)` — **FAIL**: `ERROR: column "email" of relation "profiles" does not exist`.
- **PASS:** 0 | **FAIL:** 1 (Setup) | **BLOCKED:** 1 (`confirm_rental_booking`) | **NOT TESTED:** Remaining RLS/RPC assertions (blocked by Setup failure).

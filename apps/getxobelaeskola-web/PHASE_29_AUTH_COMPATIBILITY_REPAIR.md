# PHASE 29 — AUTH COMPATIBILITY REPAIR

**Target:** `getxo-sec-test` (`getxo_sec_test`, PostgreSQL 15.20, `127.0.0.1:54322`)  
**Date:** 2026-12-22  
**Status:** **APPLIED & VERIFIED**

## 1. Root Cause
`public.handle_new_user()` (triggered `AFTER INSERT ON auth.users`) reads `NEW.raw_user_meta_data->>'nombre'` and `NEW.raw_user_meta_data->>'apellidos'`. The local `auth.users` compatibility table lacked `raw_user_meta_data JSONB`.

## 2. Applied Change
```sql
ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS raw_user_meta_data JSONB DEFAULT '{}'::jsonb;
```

## 3. Verification
- `auth.role()` verified: `COALESCE(NULLIF(auth.jwt() ->> 'role', ''), current_user::text)`.
- `INSERT INTO auth.users` in `mission08_rls_and_rpc_security.sql` succeeded without `record "new" has no field "raw_user_meta_data"`.

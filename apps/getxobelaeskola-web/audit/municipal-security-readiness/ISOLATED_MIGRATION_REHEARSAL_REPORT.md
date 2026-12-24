# ISOLATED MIGRATION REHEARSAL REPORT — GETXO BELA ESKOLA

**Date:** 2026-12-24 | **Status:** **BLOCKED (Local Supabase Stack Not Running)**

## 1. Environment Check
- **Docker**: `Docker version 29.7.2, build a7dcaa6`
- **Local Supabase (`supabase status`)**: `StatusDbInspectError: No such container: supabase_db_getxobelaeskola`.
- **Isolation**: No external database (Production `xbledhifomblirxurtyv` or DEVELOP `wdxdxwwnvaekpttvchpy`) was touched.

## 2. Rehearsal Status
- **121 Migrations (`20240101000000` → `20260404000002`)**: **NOT RUN** in a live local PostgreSQL container because `supabase_db_getxobelaeskola` is not running.
- **Static Pre-Check**: Verified 0 production refs (`xbledhifomblirxurtyv`), 1 `TRUNCATE`, 2 `DELETE`s, 26 `DROP`s, 37 `SECURITY DEFINER` functions.

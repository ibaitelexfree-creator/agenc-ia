# SECURITY CRITICAL TRIAGE REPORT — GETXO BELA ESKOLA

**Date:** 2026-12-24 | **Branch:** `develop` | **Mode:** STRICT READ-ONLY

## 1. Critical Finding: SEC-01 (Supabase DEVELOP Empty Schema)
- **Exact Vulnerability**: `getxobelaeskola-develop` (`wdxdxwwnvaekpttvchpy`) has **0 tables** in `public` schema. None of the Phase 33M RLS policies, `prevent_profile_privilege_escalation()`, `SECURITY DEFINER` `search_path` hardening, or `get_leaderboard()` RPCs are active in DEVELOP.
- **Affected Component**: Supabase DEVELOP (`wdxdxwwnvaekpttvchpy`) + all DEVELOP API routes & checkout flows.
- **Exploitable Now?**: Not for data exfiltration (DB is empty), but **blocks all runtime security verification** and causes DEVELOP app DB calls to fail.
- **Production vs DEVELOP**: Affects **DEVELOP only**; Production (`xbledhifomblirxurtyv`) is separate and untouched.
- **Evidence**: `audit/catalog-stripe-mission-11d/MISSION_11D_SUPABASE_CATALOG.json` (`all_discovered_tables: []`).
- **Potential Impact**: Complete inability to verify RLS, tenant isolation, or checkout integrity before municipal review.
- **Existing Mitigation**: Production isolation guard (`FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'`) in `src/lib/supabase/env-validation.mjs`.
- **Recommended Fix**: Apply all 121 migrations in `supabase/migrations/` to `wdxdxwwnvaekpttvchpy` (requires explicit authorization).
- **Dependencies**: Linked Supabase CLI (`wdxdxwwnvaekpttvchpy`).
- **Estimated Time**: 1.5 hours (apply migrations + seed + verify).
- **Verification Method**: Re-run `extract_supabase.js` + run RT-01..RT-10 & tenant isolation tests.

## 2. Critical Finding: SEC-02 (`SUPABASE_SERVICE_ROLE_KEY` Unrotated)
- **Exact Vulnerability**: `SUPABASE_SERVICE_ROLE_KEY` (full RLS bypass) has not been rotated since prior exposure.
- **Affected Component**: `src/lib/supabase/admin.ts`, `src/app/api/webhook/route.ts`, `src/lib/metering.ts`, `scripts/*.js`, `deploy-develop.yml`, `/root/getxo-develop.env`.
- **Exploitable Now?**: **YES** if an attacker holds the previously exposed key for `wdxdxwwnvaekpttvchpy` (or if shared).
- **Production vs DEVELOP**: Must be rotated for DEVELOP (`wdxdxwwnvaekpttvchpy`) after confirming separation from `xbledhifomblirxurtyv`.
- **Evidence**: `MISSION_10_MASTER_HANDOVER.md`, `MISSION_10C_MASTER_HANDOVER.md`.
- **Potential Impact**: Full bypass of all Supabase RLS policies.
- **Existing Mitigation**: `FORBIDDEN_PROD_SUPABASE_REF` guard in code; `GOOGLE_PRIVATE_KEY` already rotated.
- **Recommended Fix**: Execute Mission 10 Phase 2 rotation (last in sequence, after `CRON_SECRET`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY`).
- **Dependencies**: Operator confirmation of project separation + `MISSION_10B_CORRECTED_ROTATION_RUNBOOK.md`.
- **Estimated Time**: 1 hour.
- **Verification Method**: Controlled candidate container healthcheck + API route auth check.

# MUNICIPAL SECURITY READINESS REPORT — GETXO BELA ESKOLA

**Date:** 2026-12-24  
**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `814bdd41232830c5a4e7b12b59f15593224b3679`  
**Final Decision:** **PARTIAL — DOSSIER READY WITH OPEN SECURITY FINDINGS**

---

## Executive Summary (Ayuntamiento Review — 2026-12-25)

The Getxo Bela Eskola web application has undergone extensive security hardening in source code and SQL migrations (Phases 33M through 33M-30, Missions 07C, 10, 10B, 10C, 11D). However, **implemented controls in Git are not yet verified in the live DEVELOP environment**:

1. **Controls Implemented in Code/Migrations:**
   - Row Level Security (RLS) policies, `prevent_profile_privilege_escalation()` trigger, `SECURITY DEFINER` `SET search_path TO 'public', 'pg_temp'` hardening, and privacy-preserving `get_leaderboard()` RPC are written in `supabase/migrations/20260404000000_phase33m_security_remediation.sql` and `20260404000001_phase33m27_multitenancy_and_leaderboard_closure.sql`.
   - Production isolation guard (`FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'`) in `src/lib/supabase/env-validation.mjs`.
   - `GOOGLE_PRIVATE_KEY` rotated and validated in DEVELOP (`getxo-web-develop-live`).
2. **Controls NOT Verified in Live DEVELOP:**
   - **Supabase DEVELOP (`wdxdxwwnvaekpttvchpy`)** was created on `2026-12-23T14:53:56Z` and currently has **0 tables in its `public` schema** (verified read-only in Mission 11D). Therefore, none of the Phase 33M RLS policies, triggers, or RPCs are active in DEVELOP yet.
   - **Four credentials remain unrotated** since prior exposure: `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `CRON_SECRET`.
   - **Deployment to DEVELOP (`deploy-develop.yml`) is BLOCKED** by invalid local `gh` CLI authentication and unverified GitHub Secrets/Vars.

## Completion & Risk Summary

| Workstream | Completion | Evidence Status |
|---|---:|---|
| Supabase / RLS | 45% | PARTIAL (SQL written; DEVELOP DB has 0 tables) |
| Application security | 75% | PARTIAL (Static hardening present; runtime routes unverified on DEVELOP) |
| Secrets & credentials | 25% | PARTIAL (1/5 rotated: Google; 4/5 unrotated) |
| CI/CD | 50% | PARTIAL (Workflows hardened; `gh` auth & secret presence unverified) |
| Runtime verification | 35% | PARTIAL (Local unit tests; RT-01..RT-10/RT-40/live DEVELOP NOT RUN) |
| Infrastructure | 40% | PARTIAL (VPS Compose inconsistency documented; untouched) |
| Municipal documentation | 100% | PASS (Complete 10-file dossier) |
| **Overall Verified Completion** | **53%** | **PARTIAL** |

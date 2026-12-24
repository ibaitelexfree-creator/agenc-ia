# SUPABASE SERVICE ROLE SCOPE AUDIT — GETXO BELA ESKOLA

**Date:** 2026-12-24 | **Status:** **PARTIAL**

## 1. Scope & Isolation
- **DEVELOP Project**: `wdxdxwwnvaekpttvchpy` (`getxobelaeskola-develop`, `eu-central-1`, `linked: true`).
- **Production Project**: `xbledhifomblirxurtyv` (`getxobelaeskola-production`, `eu-west-1`, `linked: false`).
- **Code Guard**: `FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'` in `src/lib/supabase/env-validation.mjs`.
- **Consumers**: `src/lib/supabase/admin.ts`, `src/app/api/webhook/route.ts`, `src/lib/metering.ts`, `scripts/*.js`, `deploy-develop.yml`, `/root/getxo-develop.env`.

## 2. Containment & Rotation Plan
- Rotate `SUPABASE_SERVICE_ROLE_KEY` exclusively for `wdxdxwwnvaekpttvchpy` in Supabase Dashboard → update `/root/getxo-develop.env` and GitHub Secrets → validate via controlled candidate container.

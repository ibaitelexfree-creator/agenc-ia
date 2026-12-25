# PHASE 31 — FAILURE AND RECOVERY REGISTER

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

| ID | Stage | Error | Root Cause | Next Action |
|---|---|---|---|---|
| `ERR-31-01` | Mission 08 Test 2.1 (`authenticated`) | `permission denied for table subscriptions` | `authenticated` lacks `GRANT SELECT` on `public.subscriptions` in local baseline | Authorize `GRANT SELECT ON public.subscriptions TO authenticated` (RLS already enforces `auth.uid() = user_id`) |

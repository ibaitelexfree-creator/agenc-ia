# PHASE 32 — SUBSCRIPTION RUNTIME RESULTS

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** **PASS**

- Applied `GRANT SELECT ON public.subscriptions TO authenticated;`
- `anon` `SELECT public.subscriptions`: **PASS** (denied with SQLSTATE `42501`)
- `authenticated` User A `SELECT` own subscription (`user_id = '11111111-...'`): **PASS** (1 row)
- `authenticated` User A `SELECT` User B's subscription: **PASS** (0 rows, RLS `auth.uid() = user_id` enforced)

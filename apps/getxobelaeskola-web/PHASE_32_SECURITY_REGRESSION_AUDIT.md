# PHASE 32 — SECURITY REGRESSION AUDIT

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22  
**Status:** **PASS**

- **Public Tables with RLS Enabled:** **25 / 25**
- **Total RLS Policies:** **40**
- **New Grant:** `GRANT SELECT ON public.subscriptions TO authenticated;` (RLS `auth.uid() = user_id` enforced; `anon` still has 0 grants).
- **No regressions introduced.**

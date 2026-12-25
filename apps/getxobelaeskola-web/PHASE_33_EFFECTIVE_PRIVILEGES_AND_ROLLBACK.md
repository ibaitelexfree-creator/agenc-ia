# PHASE 33 — EFFECTIVE PRIVILEGES AND ROLLBACK

**Target:** `getxo-sec-test` (`getxo_sec_test`)  
**Date:** 2026-12-22

- **Initial State:** `authenticated` has `0` grants on `profiles`, `legal_consents`, `stripe_audit_logs`, `session_edits`, `inscripciones` (only `postgres` has grants). `anon` has `0` grants.
- **Safe Rollback:** Individual `REVOKE` statements reverse only the proposed grants without affecting pre-existing permissions:
```sql
REVOKE SELECT ON public.profiles FROM authenticated;
REVOKE INSERT ON public.legal_consents FROM authenticated;
REVOKE SELECT ON public.stripe_audit_logs FROM authenticated;
REVOKE INSERT ON public.session_edits FROM authenticated;
REVOKE SELECT ON public.inscripciones FROM authenticated;
```

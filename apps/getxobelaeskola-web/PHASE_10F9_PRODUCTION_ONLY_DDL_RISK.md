# PHASE 10F-9 — PRODUCTION-ONLY DDL RISK

- Authoritative Phase 11D DDL is not present in the local repository.
- Any manual DDL applied directly in production (`xbledhifomblirxurtyv`) without a corresponding migration in `supabase/migrations/` is **UNKNOWN** and must be reconciled by the operator.

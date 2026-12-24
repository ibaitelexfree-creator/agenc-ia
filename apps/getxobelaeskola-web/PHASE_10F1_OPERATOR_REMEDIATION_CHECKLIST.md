# PHASE 10F-1 — OPERATOR REMEDIATION CHECKLIST

1. Verify `/opt/getxo-production/getxo-develop/.env` on `vps` contains DEVELOP-only Supabase, Stripe (`pk_test_`/`sk_test_`), and Resend sandbox credentials.
2. Restore remote Linux CI GitHub CLI auth / TLS root CA.
3. Provide authoritative Phase 11D DDL if schema changes are required.
4. Authorize `git push origin develop` and controlled DEVELOP deployment.

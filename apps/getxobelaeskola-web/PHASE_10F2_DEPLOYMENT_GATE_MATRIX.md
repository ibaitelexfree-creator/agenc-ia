# PHASE 10F-2 — DEPLOYMENT GATE MATRIX

1. **Before Push (`git push origin develop`):** Operator authorization only (local commits `facc189a` & `ec62ecd2` are verified; Phase 10E-5/10F-1/10F-2 docs remain untracked unless committed).
2. **Before DEVELOP Deployment:** Operator must verify VPS `.env` (DEVELOP Supabase, Stripe `pk_test_`/`sk_test_`, Resend sandbox) and authorize deployment.
3. **Before Declaring DEVELOP Operational:** Live health check, HTTPS/Traefik check, Lighthouse/CWV, and API profiling on DEVELOP.
4. **Before Production Certification:** Independent security/performance sign-off and explicit production authorization (`0%` today).

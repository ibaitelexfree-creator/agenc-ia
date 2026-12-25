# PHASE 10F-1 — DEPLOYMENT READINESS MATRIX

| Dependency | Status | Responsible | Required Action |
|---|---|---|---|
| DEVELOP environment config | PARTIAL | Operator | Confirm `/opt/getxo-production/getxo-develop/.env` |
| `.env.develop` | NOT APPLICABLE | Operator | `docker-compose.develop.yml` uses `.env`, not `.env.develop` |
| Supabase isolation | NOT VERIFIED | Operator | Confirm DEVELOP project URL & keys |
| Stripe TEST mode | NOT VERIFIED | Operator | Confirm `pk_test_` / `sk_test_` keys |
| Email restrictions | NOT VERIFIED | Operator | Confirm Resend sandbox / test recipient |
| Remote CI auth & TLS | BLOCKED | Operator | Restore GH CLI auth / runner TLS |
| Phase 11D DDL | BLOCKED | Operator | Provide authoritative DDL |
| Docker/Compose readiness | PASS | Repo | `docker-compose.develop.yml` verified |
| Traefik & HTTPS/TLS | PARTIAL | Infra | Verify live after deploy |
| Lighthouse / CWV / API profiling | NOT VERIFIED | Agent/Operator | Run on live DEVELOP after deploy |
| Security regression | PASS | Agent | Verified locally |

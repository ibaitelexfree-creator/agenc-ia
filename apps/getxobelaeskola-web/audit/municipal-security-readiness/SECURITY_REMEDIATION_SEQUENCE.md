# SECURITY REMEDIATION SEQUENCE & PRIORITY MATRIX

| Priority | Finding | Action | Dependencies | Hours | Risk |
|---|---|---|---|---:|---|
| **P0 (Immediate Critical)** | **SEC-01** | Apply 121 migrations + seed to Supabase DEVELOP (`wdxdxwwnvaekpttvchpy`) | Explicit user auth | 1.5h | Low (empty DB) |
| **P0 (Immediate Critical)** | **SEC-02** | Rotate `SUPABASE_SERVICE_ROLE_KEY` (Step 4 of Phase 2) | Confirm DB separation; `CRON_SECRET` & Stripe rotated | 1.0h | Medium (RLS bypass if leaked) |
| **P1 (High)** | **SEC-04** | Inventory `n8n`/VPS cron & rotate `CRON_SECRET` (Step 1 of Phase 2) | Explicit user auth | 1.0h | Low |
| **P1 (High)** | **SEC-03** | Rotate `STRIPE_WEBHOOK_SECRET` (Step 2) & `STRIPE_SECRET_KEY` (Step 3) | Stripe Test Dashboard check | 1.5h | Low (Test mode) |
| **P1 (High / CI/CD)** | **SEC-05** | Re-auth `gh` CLI & verify GitHub Secrets/Vars (`TS_OAUTH_CLIENT_ID`, `VPS_SSH_KEY`, etc.) | Operator `gh auth login` | 0.5h | Low |
| **P2 (Runtime)** | **RT-01..10, RT-40** | Deploy to DEVELOP (`deploy-develop.yml`) & run live RT + tenant isolation tests | SEC-01, SEC-02, SEC-05 | 2.5h | Low |
| **P3 (Medium / App)** | **SEC-06** | Reconcile dynamic `price_data` checkout against migrated DEVELOP catalog | SEC-01 | 1.0h | Low |

**Total Critical-Path Hours**: **8.0 hours** (P0 + P1 + P2).  
**Total Remaining Engineering Hours**: **9.0–12.0 hours**.

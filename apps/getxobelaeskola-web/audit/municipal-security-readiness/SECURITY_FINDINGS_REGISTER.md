# SECURITY FINDINGS REGISTER — GETXO BELA ESKOLA

| ID | Severity | Area | Finding | Status | Evidence |
|---|---|---|---|---|---|
| **SEC-01** | **CRITICAL** | Supabase DEVELOP | `getxobelaeskola-develop` (`wdxdxwwnvaekpttvchpy`) has **0 tables** in `public` schema; Phase 33M RLS, `prevent_profile_privilege_escalation()`, and `get_leaderboard()` are NOT deployed to DEVELOP. | **OPEN** | `audit/catalog-stripe-mission-11d/MISSION_11D_SUPABASE_CATALOG.json` |
| **SEC-02** | **CRITICAL** | Secrets | `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS) has **not been rotated** since prior exposure. | **OPEN** | `MISSION_10_MASTER_HANDOVER.md`, `MISSION_10C_MASTER_HANDOVER.md` |
| **SEC-03** | **HIGH** | Secrets | `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` have **not been rotated** since prior exposure. | **OPEN** | `MISSION_10_MASTER_HANDOVER.md` |
| **SEC-04** | **HIGH** | Secrets | `CRON_SECRET` has **not been rotated**; `n8n`/VPS cron consumers not yet inventoried. | **OPEN** | `MISSION_10B_MASTER_HANDOVER.md` |
| **SEC-05** | **HIGH** | CI/CD | `gh` CLI authentication is invalid (`exit 1`); GitHub Secrets (`TS_OAUTH_CLIENT_ID`, `VPS_SSH_KEY`, `VPS_APP_DIR`) and Vars (`TS_AUDIENCE`, `VPS_TAILSCALE_HOST`) presence unverified. | **OPEN** | `MISSION_07C_DEPLOYMENT_MASTER_HANDOVER.md` |
| **SEC-06** | **MEDIUM** | Application | Checkout routes (`checkout/route.ts`, `checkout/bono/route.ts`, `checkout/rental/route.ts`) use dynamic `price_data` without Supabase DEVELOP catalog validation (since DEVELOP DB is empty). | **OPEN** | `audit/catalog-stripe-mission-11d/MISSION_11D_RECONCILIATION.md` |
| **SEC-07** | **LOW** | Secrets | `GOOGLE_PRIVATE_KEY` was previously exposed; rotated and verified in `getxo-web-develop-live` (`GOOGLE_AUTH=OK`). | **REMEDIATED** | `MISSION_10C_MASTER_HANDOVER.md` |

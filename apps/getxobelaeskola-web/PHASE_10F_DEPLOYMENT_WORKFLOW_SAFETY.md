# PHASE 10F — DEPLOYMENT WORKFLOW SAFETY

- **Workflow:** `.github/workflows/deploy-develop.yml`
- **Status:** **PASS** — Reads only `../.env.develop`, refuses fallback to `.env.production` or `../.env`, validates DEVELOP Supabase project via `env-validation.mjs`, and never modifies `/opt/getxo-production/repo`.

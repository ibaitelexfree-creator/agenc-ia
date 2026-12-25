# MANA SERVICE_ROLE DEPENDENCY INVENTORY (OPERATION D)

**Target Project:** `xbledhifomblirxurtyv` (`getxobelaeskola-production`)  
**Date:** 2026-12-24

---

## 1. Dependency Matrix

| Dependency | Confirmed | Criticality | Rotation Action | Validation |
| :--- | :---: | :---: | :--- | :--- |
| Main web app (`apps/getxobelaeskola-web/src/lib/supabase/admin.ts`, `metering.ts`, `api/module/[id]/route.ts`) | **Yes** | **High** | Update `SUPABASE_SERVICE_ROLE_KEY` in production env | Homepage, auth, API routes, admin ops |
| CI/CD (`.github/workflows/deploy-getxobelaeskola.yml` / GitHub Secrets) | **Unknown** (Prod secrets not readable locally; `deploy-develop.yml` uses `wdxdxwwnvaekpttvchpy`) | **High** | Verify & update GitHub Prod Secrets if used | Workflow dry-run / secret check |
| VPS Production `.env` | **Unknown** (not accessible from local workspace) | **High** | Update `SUPABASE_SERVICE_ROLE_KEY` on VPS & restart container | Health check & logs |
| n8n | **Unknown** (not accessible from local workspace) | **Medium/High** | Check n8n credentials for `xbledhifomblirxurtyv` & update | Test workflow execution |
| External integrations / local scripts (`debug_getxo_manafish.js`) | **Yes** (`debug_getxo_manafish.js` only) | **Low** | Delete `debug_getxo_manafish.js` after rotation | Confirm file removed |

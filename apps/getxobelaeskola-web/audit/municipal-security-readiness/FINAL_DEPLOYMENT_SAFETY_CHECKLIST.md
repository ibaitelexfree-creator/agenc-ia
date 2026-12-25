# FINAL DEPLOYMENT SAFETY CHECKLIST — GETXO BELA ESKOLA

- **Git Branch & HEAD**: `develop` @ `814bdd41232830c5a4e7b12b59f15593224b3679`
- **DEVELOP Target**: `getxo-develop` via `.github/workflows/deploy-develop.yml`
- **Supabase Project**: `wdxdxwwnvaekpttvchpy` (`getxobelaeskola-develop`)
- **Production Isolation Guard**: `FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'` in `src/lib/supabase/env-validation.mjs` + workflow guards in `deploy-develop.yml`
- **Required GitHub Secrets/Vars**: `TS_OAUTH_CLIENT_ID`, `TS_AUDIENCE`, `VPS_TAILSCALE_HOST`, `VPS_SSH_KEY`, `VPS_APP_DIR`
- **Blocker**: `gh auth status` is invalid (`exit 1`); must re-authenticate before dispatching `deploy-develop.yml`.
- **Post-Deploy Health Checks**: HTTP 200 on `https://develop.controlmanager.cloud`, `GOOGLE_AUTH=OK`, `RT-01..RT-10`, `RT-40`, tenant isolation tests.

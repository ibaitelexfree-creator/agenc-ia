# PHASE 10D — DEPLOYMENT FAILURE ROOT CAUSE

## Run `50475029362`
- **Symptom:** SSH TCP connection timeout.
- **Root Cause:** Transient network/SSH timeout. VPS is currently reachable (`SSH_OK`).

## Run `50474773673`
- **Symptom:** Deployment stopped because `../.env.develop` was missing or empty.
- **Root Cause:** `/opt/getxo-production/.env.develop` does not exist on the VPS.
- **Script Safety Analysis (`.github/workflows/deploy-develop.yml`):**
  - `git reset --hard origin/develop` runs inside `DEV_DIR` (`/opt/getxo-production/getxo-develop`), never touching `PROD_DIR` (`/opt/getxo-production/repo`).
  - `rm -f .env` only removes `.env` inside `DEV_DIR` if it is not a symlink to `../.env.develop`.
  - No `find` directory discovery is used; `PROD_DIR` comes from `secrets.VPS_APP_DIR` and `DEV_DIR` is `$(dirname "$PROD_DIR")/getxo-develop`.
  - Production was **not** impacted by either failed run.

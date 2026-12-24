# PHASE 12A.7 — HOSTING ARCHITECTURE RECONSTRUCTION

## Production (`getxobelaeskola.com`)
- **Verified (`STATIC SOURCE VERIFIED`):** Hostinger VPS running Docker Compose (`apps/getxobelaeskola-web/docker-compose.yml`), Next.js container `getxo-bela-prod` on port `3000`, Traefik reverse proxy (`web`, `websecure`, `mytlschallenge`, `n8n_default` network) routing `getxobelaeskola.com` and `www.getxobelaeskola.com`.
- **CI/CD:** `.github/workflows/deploy-getxobelaeskola.yml` deploys via SSH to `VPS_HOST`.

## Development (`develop.controlmanager.cloud`)
- **Verified (`STATIC SOURCE VERIFIED`):** `.github/workflows/deploy-develop.yml` deploys `develop` branch to an isolated `getxo-develop` directory on the VPS using `../.env.develop` (strictly isolated from `../.env.production`).
- **Traefik:** `PHASE_10F3_TRAEFIK_ISOLATION_AUDIT.md` documents isolated `getxo-dev` router.

## Limitations
- Live VPS container state and live DNS for `.com` and `develop.controlmanager.cloud` are `NOT TESTED` (no SSH/network access).

# PHASE 10F-2 — DEPLOYMENT SAFETY & ROLLBACK

- DEVELOP and production use separate directories, Compose files, Traefik routers (`getxo-dev`), and `.env` files.
- Rollback is supported by re-deploying the previous `develop` commit (`785a3aa2`) without touching production.

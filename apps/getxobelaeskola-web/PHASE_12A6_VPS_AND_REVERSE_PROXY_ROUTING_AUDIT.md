# PHASE 12A.6 — VPS AND REVERSE PROXY ROUTING AUDIT

- **Classification:** `STATIC SOURCE VERIFIED` (for `.com`) / `NOT TESTED` (for `.cloud` on live VPS)

## Findings
- `apps/getxobelaeskola-web/docker-compose.yml` (L16–28) configures Traefik (`web`, `websecure`, `mytlschallenge`, `n8n_default` network) exclusively for `getxobelaeskola.com` and `www.getxobelaeskola.com` -> `getxo-bela-prod:3000`.
- `apps/getxobelaeskola-web/docker-compose.staging.yml` (L14–18) binds `127.0.0.1:3005:3000` with `traefik.enable=false`.
- No Nginx or Apache configuration for `getxobelaeskola.cloud` exists in the repository.
- Whether a separate Traefik router or external proxy on the VPS serves `getxobelaeskola.cloud` is `NOT TESTED` (no read-only VPS access).

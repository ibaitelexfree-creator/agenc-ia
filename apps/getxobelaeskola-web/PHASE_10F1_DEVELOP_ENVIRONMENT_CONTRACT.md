# PHASE 10F-1 — DEVELOP ENVIRONMENT CONTRACT

- **Authoritative Remote Directory:** `/opt/getxo-production/getxo-develop` on `vps` (`srv1368175`).
- **Compose File:** `docker-compose.develop.yml` (`env_file: .env`, `PORT=3000`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`).
- **Routing:** Traefik (`getxo-dev` router with `mytlschallenge` TLS and `getxo-dev-noindex,getxo-dev-compress` middlewares).
- **Note:** `.env.develop` does NOT exist on `vps` and is NOT referenced by `docker-compose.develop.yml`; the Compose contract expects `.env`.

# PHASE 10F-2 — DEPLOYMENT CONTRACT AUDIT

- **Remote Directory:** `/opt/getxo-production/getxo-develop`
- **Compose File:** `docker-compose.develop.yml` (`env_file: .env`, `PORT=3000`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`)
- **Traefik Router:** `getxo-dev` (`mytlschallenge`, `getxo-dev-noindex,getxo-dev-compress`)
- **Migrations:** Not executed automatically by `docker-compose.develop.yml`; production remains isolated.

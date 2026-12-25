# PHASE 10D — PRODUCTION ISOLATION

- **Repositories:** Production (`/opt/getxo-production/repo`, branch `production`) and DEVELOP (`/opt/getxo-production/getxo-develop`, branch `develop`) are completely separate Git checkouts.
- **Containers:** Separate containers (`getxo-web` vs `getxo-web-develop` vs `getxo-web-staging`).
- **Environment Files:** Production `.env` symlinks to `/opt/getxo-production/.env.production`. `deploy-develop.yml` enforces strict isolation and refuses to fall back to `.env.production` or `../.env`.
- **Verdict:** **PASS** — Production and DEVELOP are properly isolated.

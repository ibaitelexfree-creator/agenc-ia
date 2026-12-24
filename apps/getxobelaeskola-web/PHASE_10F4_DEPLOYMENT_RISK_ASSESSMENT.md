# PHASE 10F-4 — DEPLOYMENT RISK ASSESSMENT

- **CRITICAL:** Recreating `getxo-web-develop` with `docker compose up` while `/opt/getxo-production/getxo-develop/.env` is missing will fail or lose runtime credentials.
- **HIGH:** Configuration is not reproducible from disk until `.env` is populated by the operator.

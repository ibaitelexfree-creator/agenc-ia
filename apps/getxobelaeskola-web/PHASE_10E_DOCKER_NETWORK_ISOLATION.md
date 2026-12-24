# PHASE 10E — DOCKER AND NETWORK ISOLATION

- **Containers:** `getxo-web` (production), `getxo-web-develop` (develop), `getxo-web-staging` (staging) are separate containers.
- **Networks:** `n8n_default` (Traefik reverse proxy), `bridge`, `getxo-sailing_default`, `sailing-school_default`, `orchestration_orchestrator-network`.
- **Routing:** `deploy-develop.yml` connects `getxo-web-develop` to `n8n_default` for Traefik routing (`develop.controlmanager.cloud`).
- **Verdict:** **PASS** (container and network separation verified; internal container env values intentionally not inspected).

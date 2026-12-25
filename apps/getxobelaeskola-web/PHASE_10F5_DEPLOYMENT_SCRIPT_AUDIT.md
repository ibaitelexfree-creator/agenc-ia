# PHASE 10F-5 — DEPLOYMENT SCRIPT AUDIT

- `docker-compose.develop.yml` declares `env_file: .env` and `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `PORT=3000`.
- Because `.env` is missing on disk, `docker compose up` cannot reproduce the current container's `Config.Env`.

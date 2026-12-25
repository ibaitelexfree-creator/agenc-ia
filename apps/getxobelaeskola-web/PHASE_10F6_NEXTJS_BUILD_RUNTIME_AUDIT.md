# PHASE 10F-6 — NEXTJS BUILD & RUNTIME AUDIT

- `docker-compose.develop.yml` sets `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `NODE_ENV=production`, `PORT=3000`.
- `3d7e89f17fee` was created without `APP_ENV` / `NEXT_PUBLIC_APP_ENV` in `Config.Env`.

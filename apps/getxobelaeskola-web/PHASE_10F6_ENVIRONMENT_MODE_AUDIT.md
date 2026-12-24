# PHASE 10F-6 — ENVIRONMENT MODE AUDIT

- `NODE_ENV=production`: Standard for Next.js production-optimized builds (`next start`).
- `APP_ENV` / `NEXT_PUBLIC_APP_ENV`: **ABSENT** from `3d7e89f17fee` `Config.Env` (omitted at container creation on `2026-12-15`).
- `NEXT_PUBLIC_APP_URL`: `https://develop.controlmanager.cloud` (used by `env-validation.mjs` for DEVELOP origin validation).

# PHASE 9 DEVELOP DEPLOYMENT RUNBOOK (DO NOT EXECUTE)
- **Target Branch / Commit:** `develop` (`38e6689916d4e4e5c49f27ada5dfe09f28add813` + Phase 3, 4, 6, 9 local changes)
- **Compose / Dockerfile:** `docker-compose.develop.yml`, `Dockerfile.develop`
- **Pre-Deployment Checks:**
  1. `npx vitest run src/lib/homepage-perf-regressions.test.ts src/components/blobs/BlobCard.test.tsx` (8/8 PASS)
  2. `npm run build` (exit code 0)
  3. `npx tsc --noEmit --incremental false` (exit code 0)
- **Deployment Procedure:** Build & bring up `develop` container via `docker compose -f docker-compose.develop.yml up -d --build` (only after explicit authorization).
- **Smoke Tests & Post-Deploy:** Verify HTTP 200 on `https://develop.controlmanager.cloud/en/`, verify `sea-video-s2.mp4` (`3.55 MB`) and `BlobCard` deferred loading in Chrome DevTools, and run Lighthouse.
- **Rollback:** Revert to previous container image tag / previous `develop` commit and `docker compose -f docker-compose.develop.yml up -d`.

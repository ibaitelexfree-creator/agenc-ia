# PHASE 19 — DELIVERABLE A: ENVIRONMENT AND DOCKER DIAGNOSTICS

**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch / HEAD:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`  
**Date:** 2026-12-20

---

## 1. Commands & Outputs
- `docker version; docker ps`:
  - Docker Client `29.7.2` (API `1.55`, `windows/amd64`) is installed.
  - Failed with: `WARNING: Error loading config file: open C:\Users\User\.docker\config.json: Access is denied.` and `permission denied while trying to connect to the docker API at npipe:////./pipe/docker_engine`.
- `Get-Command psql, supabase, pg_ctl`: Returned no installed binaries on `PATH`.

## 2. Root Cause & Alternatives
- **Root Cause:** The sandboxed Windows execution environment denies access to `\\.\pipe\docker_engine` and `C:\Users\User\.docker\config.json`.
- **Alternatives:** No local `psql`, `pg_ctl`, or `supabase` CLI is available on `PATH`.
- **Recommended Next Action:** Operator must run Docker/PostgreSQL 15+ outside the restricted sandbox or grant authorized access to an isolated staging PostgreSQL instance.

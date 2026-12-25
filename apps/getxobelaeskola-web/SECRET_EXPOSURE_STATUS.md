# SECRET EXPOSURE STATUS — MISSION 11

**Policy:** All previously exposed production credentials are treated as compromised until an authorized operator confirms rotation. Rotation is never inferred from the presence of environment variables.

## 1. Repository Cleanup & Scanner Verification

- **`node ../../scripts/secret-scan.mjs`:** Exited `0` (`4545 tracked files checked, 0 findings`).
- **Scanner Gap Identified (`INF-02`):** `scripts/legacy/temp_docker_compose.yml` (tracked in `HEAD`) contains hardcoded `DB_POSTGRESDB_PASSWORD=KvqxdmLs0C3EYVafiuQM`, `POSTGRES_PASSWORD: KvqxdmLs0C3EYVafiuQM`, and `N8N_ENCRYPTION_KEY=M8YLuL/IkfQdvexsE6ZOJX1HXaYoBvWN`. `secret-scan.mjs` missed these because `RULES[10]` requires quotes around values and omits `DB_POSTGRESDB_PASSWORD` / `N8N_ENCRYPTION_KEY`. It also skips `.n8n_local/` (714 tracked files).
- **Browser Secret Hygiene:** Verified zero `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `CRON_SECRET`, `INTERNAL_API_SECRET`, `GOOGLE_API_KEY`, or `FIREBASE_PRIVATE_KEY` in `'use client'` components or `NEXT_PUBLIC_*` variables.

## 2. Credential Rotation Status

| Credential / Secret | Exposure Context | Rotation Status |
| :--- | :--- | :--- |
| `SUPABASE_SERVICE_ROLE_KEY` (prod) | Previously exposed / shared `.env.production` with `orchestrator` (`INF-01`) | **UNKNOWN** (requires operator confirmation) |
| `STRIPE_SECRET_KEY` & `STRIPE_WEBHOOK_SECRET` | Shared `.env.production` with `orchestrator` (`INF-01`) | **UNKNOWN** (requires operator confirmation) |
| `GITHUB_TOKEN` / `CRON_SECRET` / `INTERNAL_API_SECRET` | Shared `.env.production` with `orchestrator` (`INF-01`) | **UNKNOWN** (requires operator confirmation) |
| `DB_POSTGRESDB_PASSWORD` / `N8N_ENCRYPTION_KEY` | Hardcoded in `HEAD:scripts/legacy/temp_docker_compose.yml` | **NOT ROTATED** (still present in `HEAD`) |
| `ORCHESTRATOR_FIX_KEY` fallback (`maestro_repara_001`) | Hardcoded fallback in `orchestration/index.js:2561` | **NOT ROTATED** |

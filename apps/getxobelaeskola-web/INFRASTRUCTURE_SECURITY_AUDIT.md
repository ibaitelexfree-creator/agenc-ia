# INFRASTRUCTURE & SUPPLY CHAIN SECURITY AUDIT — MISSION 11

**Auditor:** Agent D (Infrastructure & Supply Chain Security)
**Target:** Root & app `Dockerfile*`, `docker-compose*.yml`, `.github/workflows/**`, `scripts/**`, `package-lock.json`, `sbom.cdx.json`

## Summary
- **Critical:** 1 (`INF-01`)
- **High:** 3 (`INF-02`..`INF-04`)
- **Medium:** 3 (`INF-05`..`INF-07`)
- **Low / Info:** 2 (`INF-08`..`INF-09`)
- **npm audit:** **NOT TESTED** (`403 Forbidden` from `registry.npmjs.org` in offline sandbox).

## Key Findings
1. **INF-01 (Critical):** `orchestrator` and `mission-control` in root `docker-compose.yml:45-104` are exposed over HTTPS without authentication middleware, include unauthenticated SSRF (`/api/visual/proxy?url=...`) and control endpoints (`/mcp/execute`, `/api/resources/*`), and share `.env.production`.
2. **INF-02 (High):** `scripts/legacy/temp_docker_compose.yml` contains hardcoded `DB_POSTGRESDB_PASSWORD`, `POSTGRES_PASSWORD`, `N8N_ENCRYPTION_KEY`, and `--api.insecure=true` in `HEAD`, bypassing `scripts/secret-scan.mjs` (which requires quotes in `RULES[10]` and skips `.n8n_local/`).
3. **INF-03 (High):** Production `Dockerfile` injects placeholder `.env.local` (`https://placeholder.supabase.co`), runs `npm install` instead of `npm ci`, and copies builder `/app/node_modules` (shipping `devDependencies`).
4. **INF-04 (High):** `package-lock.json` is missing `integrity` hashes on 2,207 of 2,333 (94.6%) entries; `sbom.cdx.json` is encoded in UTF-16LE with BOM (`fffe7b00`) and mismatches `package-lock.json`; `xlsx@0.18.5` has unpatched CVEs.
5. **INF-05 (Medium):** CI/CD gaps: `appleboy/ssh-action` lacks `fingerprint`; `trivy-action` only scans `fs` at `CRITICAL`; `deploy-getxobelaeskola.yml` stops containers before build; `fast-lane.yml`/`fast-verify.yml` use `@latest`; hardened workflows are uncommitted.
6. **INF-06 (Medium):** `scripts/deploy.sh` healthcheck targets `/api/health` (does not exist); app-level `docker-compose*.yml` reference missing local `Dockerfile`.
7. **INF-07 (Medium):** Containers lack `@sha256:` base image digests, `read_only: true`, resource limits, and `HEALTHCHECK`; `Dockerfile.openclaw` runs as `root`.
8. **INF-08 (Low):** `env-validation.mjs` lacks production fail-fast checks and `*.getxobelaeskola.cloud` wildcard; `.env.production.example` is missing runtime vars.
9. **INF-09 (Info):** 714 `.n8n_local/` files remain git-tracked; root `vercel.json` drifts from app `vercel.json`.

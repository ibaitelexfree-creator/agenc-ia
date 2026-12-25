# PHASE 12A.5 — INFRASTRUCTURE INVENTORY

- **Mission:** Phase 12A.5 (READ-ONLY Infrastructure Forensic Audit)
- **Repository HEAD SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop` branch)
- **Target Endpoint:** `https://getxobelaeskola.cloud/api/notion/sync`

## Infrastructure Inventory Table

| Component | Exists | Location | Responsibility | Evidence |
|---|---|---|---|---|
| **Traefik Reverse Proxy (Production)** | Confirmed (for `.com`) | `apps/getxobelaeskola-web/docker-compose.yml` (L16–28) | TLS termination (`mytlschallenge`), HTTP→HTTPS redirect, routing `getxobelaeskola.com` / `www.getxobelaeskola.com` to port `3000` | `docker-compose.yml` labels; `n8n_default` external network |
| **Traefik Router (Develop)** | Confirmed (documented) | `PHASE_10F3_TRAEFIK_ISOLATION_AUDIT.md` (L3) | Isolated `getxo-dev` router on port `3000` | `PHASE_10F3_TRAEFIK_ISOLATION_AUDIT.md` |
| **Next.js App Container (Prod)** | Confirmed | `apps/getxobelaeskola-web/docker-compose.yml` (L2–40) | Runs Next.js server (`getxo-bela-prod`) on port `3000` | `docker-compose.yml`, `.github/workflows/deploy-getxobelaeskola.yml` |
| **Next.js App Container (Staging)** | Confirmed | `apps/getxobelaeskola-web/docker-compose.staging.yml` (L2–30) | Loopback-only (`127.0.0.1:3005:3000`), `traefik.enable=false` | `docker-compose.staging.yml` |
| **GitHub Actions CI/CD** | Confirmed | `.github/workflows/deploy-getxobelaeskola.yml`, `deploy-develop.yml` | SSH deployment to VPS (`VPS_HOST`, `VPS_APP_DIR`) | `.github/workflows/` |
| **Domain `getxobelaeskola.cloud` Routing** | Unverified / External | Not in `docker-compose.yml` | Target of Supabase `pg_net` triggers (`https://getxobelaeskola.cloud/api/notion/sync`) | `src/app/api/newsletter/subscribe/route.ts:79`, `src/lib/resend.ts:7`, Phase 12A.4 evidence |
| **Cloudflare / CDN / WAF** | Unverified (external) | No config files in repo | Potential DNS/CDN/WAF in front of `getxobelaeskola.cloud` | Not present in repo; live DNS blocked in sandbox (`Access is denied`) |
| **Nginx / Apache** | Not Found | N/A | N/A | `git grep` found no `nginx.conf` or Apache vhost configs for the app |

## Classification Summary
- **Confirmed:** Traefik + Docker Compose (`getxo-bela-prod`) for `getxobelaeskola.com`, Next.js application server, GitHub Actions SSH deploy.
- **Unverified:** External DNS, CDN/WAF, and reverse proxy/hosting configuration specifically serving `getxobelaeskola.cloud`.

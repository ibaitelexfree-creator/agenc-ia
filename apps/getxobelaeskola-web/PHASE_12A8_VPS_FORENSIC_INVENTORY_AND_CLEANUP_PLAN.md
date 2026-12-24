# PHASE 12A.8 — VPS FORENSIC INVENTORY & CLEANUP PLAN

**Repository:** `ibaitelexfree-creator/agenc-ia` (`apps/getxobelaeskola-web`)  
**Scope:** Workstream B — Hostinger VPS Forensic Inventory (Docker, Applications, Filesystem, Domains/Traefik, Databases, Scheduled Tasks, Cleanup Plan)

## 1. Environment Constraint (Honest Disclosure)
- **Live VPS SSH Access:** `BLOCKED` in the current local Windows sandbox (no network access, `~/.ssh` inaccessible).
- **What Is Verified:** Repository-defined Docker, Compose, Traefik, and domain configurations (`STATIC SOURCE VERIFIED`).
- **What Requires Operator Execution:** Live container, volume, filesystem (`/opt/`, `/var/www/`, `/srv/`, `/home/`, `/etc/`), database, and crontab inspection on the Hostinger VPS.

## 2. Repository-Verified Docker & Proxy Inventory

| Container / Service | Image / Build | Status (Repo) | Ports | Compose Project | Data Volumes | Purpose | Classification |
|---|---|---|---|---|---|---|---|
| `getxo-bela-prod` | `Dockerfile` (Next.js) | Defined in `docker-compose.yml` | `3000` (internal) | `getxobelaeskola-web` | None declared in compose | Production Getxo Bela Eskola web app | **KEEP** |
| Staging container | `Dockerfile.develop` | Defined in `docker-compose.staging.yml` | `127.0.0.1:3005:3000` | `getxobelaeskola-web` | None declared in compose | Local/staging preview (`traefik.enable=false`) | **REVIEW** |
| `n8n_default` (external network) | External | Referenced in `docker-compose.yml` | N/A | External (`n8n`) | Unknown on live VPS | Traefik proxy network shared with n8n | **REVIEW** (verify if n8n is required) |

## 3. Domains & Reverse Proxy (Repository-Verified)
- **Production (`docker-compose.yml`):** Traefik (`web`, `websecure`, `mytlschallenge`) routes `getxobelaeskola.com` and `www.getxobelaeskola.com` → `getxo-bela-prod:3000`.
- **DEVELOP (`develop.controlmanager.cloud`):** Referenced in `oauth-redirect.ts` and `PHASE_12A7_DOMAIN_REFERENCE_INVENTORY.md`; live Traefik router on VPS `NOT TESTED`.
- **Legacy (`getxobelaeskola.cloud`):** Still referenced in `src/lib/api.ts`, `src/lib/api-headers.ts`, `src/lib/google-calendar.ts`, `src/lib/platform.ts`, `src/lib/seo.ts`, and tests. No Nginx/Apache/Traefik config for `.cloud` exists in the repo.

## 4. Operator Read-Only Forensic Commands (Run on Hostinger VPS)
To complete Sections 4.1–4.6 on the live VPS without modifying state, run:
```bash
docker ps -a --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
docker compose ls
docker volume ls
docker network ls
ls -la /opt /var/www /srv /home
crontab -l; systemctl list-timers --all
```

## 5. Cleanup Plan Template (Pending Live VPS Output)
- **Do NOT delete** any container, volume, database, or directory until dependencies are verified.
- Once the read-only output above is provided, each `REMOVE CANDIDATE` (e.g., unrelated ControlManager services, abandoned Next.js/Vercel remnants, unused n8n/monitoring stacks) will be documented with backup (`tar`/`pg_dump`), restore procedure, and exact removal commands.

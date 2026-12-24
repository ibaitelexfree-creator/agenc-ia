# Docker Hardening Report — Mission 10

**Date:** 2026-12-19  
**Scope:** All active Dockerfiles, Docker Compose files, and `.dockerignore` files in `c:\Users\User\Desktop\agenc-ia` (excluding `backups/` and `.jules_bases/`).

---

## 1. Executive Summary

A full security audit of the containerization layer identified **critical** secret-exposure issues (private secrets passed via Docker `ARG`/`ENV` in `Dockerfile` and `docker-compose.yml`, plus hardcoded credentials in `infra/docker/docker-compose.openclaw.yml`, `orchestration/docker-compose.yml`, and `orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml`), **high** privilege/network-exposure issues (root container execution in `orchestration/Dockerfile`, missing `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]`, and internal DB/monitoring ports bound to `0.0.0.0`), and **medium** `.dockerignore` gaps in `orchestration/orchestrator-api/.dockerignore`.

All identified issues in the active Dockerfiles, Compose files, and `.dockerignore` files have been remediated.

---

## 2. Findings & Remediations

### 2.1 Private Build Arguments & `ENV` Secret Exposure
| File | Finding | Remediation |
| :--- | :--- | :--- |
| `Dockerfile` | Private secrets (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_PRIVATE_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_CALENDAR_ID`) were declared as `ARG` and baked into `ENV` in the `builder` stage. | Removed all private `ARG` and `ENV` declarations; retained only public `NEXT_PUBLIC_*` build arguments. |
| `docker-compose.yml` | `web.build.args` passed all 7 private secrets at build time; `orchestrator` passed 6 API keys/tokens inline in `environment:`. | Removed private `build.args` from `web` (runtime secrets are injected via `env_file: .env`); switched `orchestrator` to `env_file: .env`. |
| `Dockerfile.develop` & `docker-compose.develop.yml` | Already restricted to public `NEXT_PUBLIC_*` build args and runtime `env_file`. | Verified compliant; added container hardening (`cap_drop`, `security_opt`). |
| `apps/getxobelaeskola-web/docker-compose.yml` & `docker-compose.staging.yml` | Already restricted to public `NEXT_PUBLIC_*` build args and runtime `env_file`. | Verified compliant; added container hardening (`cap_drop`, `security_opt`). |

### 2.2 Hardcoded Credentials in Compose Files
| File | Finding | Remediation |
| :--- | :--- | :--- |
| `infra/docker/docker-compose.openclaw.yml` | Hardcoded `OPENCLAW_TELEGRAM_TOKEN` and `--token clawdebot-fixed` in `command`. | Replaced with required env var interpolation (`${OPENCLAW_TELEGRAM_TOKEN:?...}`, `${OPENCLAW_GATEWAY_TOKEN:?...}`). |
| `orchestration/docker-compose.yml` | Hardcoded `POSTGRES_PASSWORD: password`, `DATABASE_URL` fallback with `password`, `GF_SECURITY_ADMIN_PASSWORD=admin`, and `QDRANT__SERVICE__API_KEY=maestro_seguro_qdrant_2026`. | Replaced all with required env var interpolation (`:?must be set`). |
| `orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml` | Hardcoded `GF_SECURITY_ADMIN_PASSWORD=admin`. | Replaced with `${GF_SECURITY_ADMIN_PASSWORD:?GF_SECURITY_ADMIN_PASSWORD must be set}`. |

### 2.3 Container Privileges, Capabilities & Root Execution
| File | Finding | Remediation |
| :--- | :--- | :--- |
| `orchestration/Dockerfile` | Single-stage build running as `root` with `python3`, `make`, `g++` left in the runtime image. | Converted to multi-stage build (`builder` -> `runtime`) and set `USER node`. |
| `apps/mission-control-ui/Dockerfile` | Already multi-stage with `USER nextjs`. | Verified compliant. |
| `orchestration/orchestrator-api/Dockerfile` | Already multi-stage with `USER node`. | Verified compliant. |
| `infra/docker/Dockerfile.openclaw` | Runs as `root` (needed for `/root/.openclaw` host volume mount in `docker-compose.openclaw.yml`). | Noted; `control-manager` service hardened with `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]`. |
| All active Compose files | Missing `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]`. | Added `cap_drop: [ALL]` and `security_opt: [no-new-privileges:true]` to all services (`tailscale` retains only `cap_add: [NET_ADMIN]`). |

### 2.4 Network & Port Exposure
| File | Finding | Remediation |
| :--- | :--- | :--- |
| `infra/docker/docker-compose.openclaw.yml` | Port `18789:18789` bound to `0.0.0.0`. | Bound strictly to `127.0.0.1:18789:18789`. |
| `infra/docker/docker-compose.prod.yml` | Ports `3323:3323` and `6333:6333` bound to `0.0.0.0`. | Bound strictly to `127.0.0.1:3323:3323` and `127.0.0.1:6333:6333`. |
| `orchestration/docker-compose.yml` | Internal DB/monitoring ports (`3002`, `5432`, `6379`, `9090`, `3001`, `6333`, `6334`) bound to `0.0.0.0`. | Bound all internal service ports strictly to `127.0.0.1`. |
| `orchestration/orchestrator-api/monitoring/docker-compose.monitoring.yml` | Monitoring ports (`9090`, `3001`, `9100`) bound to `0.0.0.0`. | Bound strictly to `127.0.0.1`. |

### 2.5 `.dockerignore` Coverage
| File | Finding | Remediation |
| :--- | :--- | :--- |
| `.dockerignore` (root) | Strong coverage (`.env`, `.env.*`, `*.pem`, `*.key`, `*service-account*`, `*credentials*`, `.git`, `node_modules`, `backups`, `scratch`). | Verified compliant. |
| `orchestration/orchestrator-api/.dockerignore` | Only excluded `.env`, `.env.local`, `.env.*.local`, `.env.test`; missed `.env.*` and key/credential patterns. | Added `.env.*` (with `!.env.example`), `*.pem`, `*.key`, `*.p12`, `*.pfx`, `*credentials*`, `*service-account*`. |

---

## 3. Validation Results

1. **Secret Scan (`Select-String`)**: Ran across all 11 active Dockerfiles and Compose files for private `ARG`/`ENV` keys and hardcoded credentials (`SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `GOOGLE_PRIVATE_KEY`, `WEBHOOK_SECRET`, `RESEND_API_KEY`, `8375089119`, `clawdebot-fixed`, `maestro_seguro`, `POSTGRES_PASSWORD: password`, `GF_SECURITY_ADMIN_PASSWORD=admin`). **Result: 0 matches.**
2. **`docker compose config`**: `docker --version` returned `Docker version 29.7.2`, but `docker compose` is not installed/available in this environment (`docker: unknown command: docker compose`, plus `C:\Users\User\.docker\config.json: Access is denied`).

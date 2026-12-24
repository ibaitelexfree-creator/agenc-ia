# PHASE 03 — WORKSTREAM A: FINAL VPS INVENTORY

## Objective
Reconcile the actual Docker state of `srv1368175` against the Phase 02 Master Handover (which reported 11 running / 3 exited while listing 12 running).

## Scope & Methodology
Read-only inspection via `docker ps -a`, `docker compose ls -a`, and container counts.

## Actual Results & Evidence
- **Total containers:** 15
- **Running:** 12
- **Exited:** 3
- **Paused:** 0

| Container | Status | Application | Network | Published Ports | Persistence | Verdict |
|---|---|---|---|---|---|---|
| `qdrant-independent` | Up 3 hours | Qdrant | `qdrant-net` | `127.0.0.1:6335->6333`, `127.0.0.1:6336->6334` | `/opt/qdrant/storage` | PASS |
| `getxo-web` | Up 2 days | Getxo Bela Eskola Prod | `repo_default` | `3000/tcp` | Repo/DB | PASS |
| `getxo-web-develop` | Up 4 days | Getxo Bela Eskola DEV | `getxo-develop_default` | `3000/tcp` | Repo/DB | PASS |
| `getxo-web-staging` | Up 2 weeks (healthy) | Getxo Bela Eskola Staging | `getxo-staging_default` | `127.0.0.1:3005->3000` | Repo/DB | PASS |
| `evolution_api` | Up 2 weeks | Evolution API | `evolution-api_default` | `127.0.0.1:8080->8080` | Volume | PASS |
| `postgres_evolution` | Up 2 weeks | Evolution Postgres | `evolution-api_default` | `5432/tcp` | Volume | PASS |
| `redis_evolution` | Up 2 weeks | Evolution Redis | `evolution-api_default` | `6379/tcp` | Volume | PASS |
| `n8n-n8n-1` | Up 2 weeks | n8n | `n8n_default` | `127.0.0.1:5678->5678` | Volume | PASS (Protected) |
| `n8n-n8n-worker-1` | Up 2 weeks | n8n Worker | `n8n_default` | `5678/tcp` | Volume | PASS (Protected) |
| `n8n-postgres` | Up 2 weeks | n8n Postgres | `n8n_default` | `5432/tcp` | Volume | PASS (Protected) |
| `redis` | Up 2 weeks | n8n Redis | `n8n_default` | `6379/tcp` | Volume | PASS (Protected) |
| `n8n-traefik-1` | Up 2 weeks | Traefik | `n8n_default` | `0.0.0.0:80->80`, `0.0.0.0:443->443` | `/letsencrypt` | PASS (Protected) |
| `qdrant-standalone` | Exited (255) 7 months ago | Legacy Qdrant | - | `6333-6334` (inactive) | Legacy | PRESERVED |
| `qdrant` | Exited (143) 9 months ago | Legacy Qdrant | - | - | Legacy | PRESERVED |
| `n8n-import` | Exited (0) 10 months ago | n8n Import | - | - | - | PRESERVED (Protected) |

## Findings & Status
- Discrepancy resolved: **12 running + 3 exited = 15 total** (Phase 02 miscounted 12 as 11).
- **Status: PASS**. Protected resources were not modified.

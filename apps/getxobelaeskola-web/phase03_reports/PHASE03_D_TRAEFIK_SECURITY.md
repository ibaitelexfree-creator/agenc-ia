# PHASE 03 — WORKSTREAM D: TRAEFIK SECURITY REVIEW

## Objective
Assess actual exposure of `--api.insecure=true` on `n8n-traefik-1` without modifying n8n.

## Actual Results & Evidence
- `n8n-traefik-1` Cmd includes `--api.insecure=true`.
- Published ports: `0.0.0.0:80->80/tcp`, `0.0.0.0:443->443/tcp` (port `8080` is NOT published by Traefik).
- Host `127.0.0.1:8080/api/overview` returned `HTTP 404` (port `127.0.0.1:8080` is occupied by `evolution_api`, not Traefik).
- **Distinction:**
  - Insecure API enabled: **YES** (inside container).
  - Reachable from host: **NO** (port 8080 not published).
  - Reachable publicly: **NO**.
  - Reachable from `n8n_default` Docker network: **YES** (on container IP `172.18.0.7:8080` from other containers on `n8n_default`).

## Status
- **Status: PASS** (Low risk; isolated to `n8n_default` internal network). Protected n8n was not modified.

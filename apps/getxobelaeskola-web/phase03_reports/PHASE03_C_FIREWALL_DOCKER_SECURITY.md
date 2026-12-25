# PHASE 03 — WORKSTREAM C: FIREWALL AND DOCKER NETWORK SECURITY

## Objective
Verify UFW, iptables, listening sockets, and Docker network exposure.

## Actual Results & Evidence
- **UFW:** Active. Default: `deny (incoming)`, `allow (outgoing)`, `deny (routed)`. Allowed: `22/tcp`, `80/tcp`, `443/tcp` (IPv4 & IPv6).
- **Public Listening Sockets (`ss -tulpn`):**
  - `0.0.0.0:22` / `[::]:22` (`sshd`) — SSH access.
  - `0.0.0.0:80` / `[::]:80` (`docker-proxy` -> `n8n-traefik-1`) — HTTP redirect to HTTPS.
  - `0.0.0.0:443` / `[::]:443` (`docker-proxy` -> `n8n-traefik-1`) — HTTPS reverse proxy.
- **Localhost-Only Sockets (`127.0.0.1`):**
  - `5678` (n8n), `8080` (Evolution API), `3005` (Staging), `6335` & `6336` (Qdrant), `65529` & `1721` (monarx-agent), `53` (systemd-resolve).
- **iptables `DOCKER-USER`:** Empty (no custom rules), but all non-Traefik container ports are bound to `127.0.0.1`, preventing external access.

## Status
- **Status: PASS**. No unexpected public database or management ports.

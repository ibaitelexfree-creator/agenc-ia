# MISSION 08 — TAILSCALE ARCHITECTURE DESIGN

**Date:** 2026-12-23
**Branch:** `develop`
**Target:** `getxo-develop` / `web-develop` (DEVELOP ONLY)

## 1. Confirmed Facts vs. Hypotheses
- **Confirmed:** `ubuntu-latest` GitHub-hosted runner timed out (`dial tcp 76.13.52.6:22: i/o timeout`); local `Test-NetConnection -ComputerName 76.13.52.6 -Port 22` succeeded (`TcpTestSucceeded: True`).
- **Hypothesis:** VPS/provider firewall drops dynamic GitHub Actions egress IPs on port 22.

## 2. Recommended Architecture: Tailscale Ephemeral OAuth + Existing SSH Action
```mermaid
flowchart LR
  GHA["GitHub Actions (ubuntu-latest, tag:ci)"] -->|"OAuth Client (ephemeral)"| TS["Tailscale Control Plane"]
  GHA -->|"WireGuard Tunnel (100.x.y.z:22)"| VPS["VPS (tag:vps-develop)"]
  VPS -->|"Isolated ../.env.develop"| DEV["getxo-develop / web-develop"]
```
- **Action:** `tailscale/github-action@v4` with `oauth-client-id` (`TS_OAUTH_CLIENT_ID`), `oauth-secret` (`TS_OAUTH_SECRET`), and `tags: tag:ci`.
- **Ephemeral Lifecycle:** Node is auto-created as ephemeral, pre-approved via tag, and auto-logged-out when the job finishes.
- **ACL Least Privilege:** `tag:ci` → `tag:vps-develop:22` ONLY (no lateral Tailnet access, no production access).

# MISSION 08 — IMPLEMENTATION AND ROLLBACK PLAN

**Date:** 2026-12-23
**Status:** DESIGN ONLY — NOT IMPLEMENTED

## 1. VPS Requirements (No Downtime)
1. Install Tailscale on VPS (`curl -fsSL https://tailscale.com/install.sh | sh`) — **0.25 h**.
2. Authenticate VPS with `tag:vps-develop` — **0.25 h**.
3. Configure Tailscale ACL: allow `tag:ci` → `tag:vps-develop:22` only — **0.25 h**.
4. Add `TS_OAUTH_CLIENT_ID`, `TS_OAUTH_SECRET`, `VPS_TAILSCALE_HOST` to GitHub `develop` environment secrets — **0.25 h**.

## 2. Rollback Plan
- Revert `.github/workflows/deploy-develop.yml` to `appleboy/ssh-action` with `secrets.VPS_HOST` if Tailscale fails.
- Disable/revoke `TS_OAUTH_CLIENT_ID` in Tailscale Admin Console on any credential compromise.

## 3. Staged Testing Plan
1. Verify `tailscale status` on VPS.
2. Test ephemeral `tailscale/github-action@v4` + `nc -zv $VPS_TAILSCALE_HOST 22` without deploying.
3. Run controlled `deploy-develop.yml` after explicit authorization.

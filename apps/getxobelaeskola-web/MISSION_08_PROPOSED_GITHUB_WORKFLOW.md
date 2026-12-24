# MISSION 08 — PROPOSED GITHUB WORKFLOW (NOT IMPLEMENTED)

**Status:** `PROPOSED — NOT IMPLEMENTED`

```yaml
# PROPOSED — NOT IMPLEMENTED
  deploy:
    needs: [security-gate]
    runs-on: ubuntu-latest
    environment: develop
    steps:
      - name: Connect to Tailscale
        uses: tailscale/github-action@v4
        with:
          oauth-client-id: ${{ secrets.TS_OAUTH_CLIENT_ID }}
          oauth-secret: ${{ secrets.TS_OAUTH_SECRET }}
          tags: tag:ci

      - name: Deploy develop to VPS via SSH (Tailscale)
        uses: appleboy/ssh-action@8d6a3605210a3b96306e905315109242e819a21f # v1.0.3
        with:
          host: ${{ secrets.VPS_TAILSCALE_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          command_timeout: 30m
```
- **Required New Secrets (NAMES ONLY):** `TS_OAUTH_CLIENT_ID`, `TS_OAUTH_SECRET`, `VPS_TAILSCALE_HOST` (or MagicDNS name).
- **Existing Secrets Preserved:** `VPS_USER`, `VPS_SSH_KEY`, `VPS_APP_DIR`.

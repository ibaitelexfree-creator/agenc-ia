# MISSION 08.1 — FINAL IMPLEMENTATION DESIGN

**Status:** `PROPOSED — NOT IMPLEMENTED`

```yaml
# PROPOSED — NOT IMPLEMENTED
  deploy:
    needs: [security-gate]
    runs-on: ubuntu-latest
    environment: develop
    permissions:
      id-token: write
      contents: read
    steps:
      - name: Connect to Tailscale (OIDC)
        uses: tailscale/github-action@v4
        with:
          oauth-client-id: ${{ secrets.TS_OAUTH_CLIENT_ID }}
          audience: ${{ secrets.TS_AUDIENCE }}
          tags: tag:ci

      - name: Deploy develop via Native OpenSSH
        env:
          VPS_SSH_KEY: ${{ secrets.VPS_SSH_KEY }}
          VPS_USER: ${{ secrets.VPS_USER }}
          VPS_TAILSCALE_HOST: ${{ secrets.VPS_TAILSCALE_HOST }}
        run: |
          install -m 600 <(printf '%s\n' "$VPS_SSH_KEY") /tmp/vps_key
          ssh -i /tmp/vps_key -o StrictHostKeyChecking=accept-new -o ConnectTimeout=15 "$VPS_USER@$VPS_TAILSCALE_HOST" 'bash -s' <<'EOF'
            # Existing isolated getxo-develop deployment script
          EOF
          rm -f /tmp/vps_key
```

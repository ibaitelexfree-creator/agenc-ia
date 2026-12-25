# PHASE 12A.7 — CLOUDFLARE AND VERCEL DEPENDENCY AUDIT

## Findings (`STATIC SOURCE VERIFIED`)
- **Cloudflare:** No Cloudflare API proxy, WAF, or Tunnel configuration exists in `apps/getxobelaeskola-web/`. Only `cdnjs.cloudflare.com` is referenced in map components (`NauticalMap.tsx`, `NavigationMap.tsx`, `Map.tsx`) for Leaflet marker assets. This aligns with the operator's understanding that Cloudflare is not proxying application API traffic.
- **Vercel:** Zero active `vercel.app` or Vercel deployment dependencies remain in `apps/getxobelaeskola-web/`. Production deploys to Hostinger VPS via `.github/workflows/deploy-getxobelaeskola.yml`.

# PHASE 12A.6 — OPERATOR EVIDENCE AND BLOCKER REGISTER

| Blocker ID | Description | Required Operator Action |
|---|---|---|
| `BLK-12A6-01` | Live DNS for `getxobelaeskola.cloud` blocked in sandbox | Provide `A`, `AAAA`, `CNAME`, `NS` records and proxy status |
| `BLK-12A6-02` | CDN/WAF logs unavailable | Export Cloudflare/WAF events for `2026-12-19 11:14–11:25 UTC` (no secrets/PII) |
| `BLK-12A6-03` | VPS/Reverse proxy logs unavailable | Export Traefik/Nginx access logs for `getxobelaeskola.cloud` in same window |
| `BLK-12A6-04` | Next.js container logs unavailable | Export `docker logs getxo-bela-prod` for `[notion/sync]` in same window |
| `BLK-12A6-05` | Hosting account/billing status unavailable | Confirm active/suspended/quota status for `getxobelaeskola.cloud` |

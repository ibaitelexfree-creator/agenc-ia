# PHASE 12A.5 — OPERATOR EVIDENCE REQUEST

To definitively attribute HTTP `402` and verify the `getxobelaeskola.cloud` request path, the operator must provide the following minimal, non-sensitive evidence:

| Evidence | Where to obtain it | Time range | Required fields | Sensitive data restrictions |
|---|---|---|---|---|
| **DNS Records** | DNS provider / `dig getxobelaeskola.cloud` | Current | `A`, `AAAA`, `CNAME`, `NS` records, proxy status | None |
| **CDN / WAF Events** | Cloudflare (if used) | `2026-12-19 11:14:00` to `11:25:00 UTC` | Timestamp, HTTP status (`402`), WAF rule ID / action, Ray ID | No auth headers, no request bodies, no PII |
| **Reverse Proxy Logs** | VPS Traefik / Nginx access logs | `2026-12-19 11:14:00` to `11:25:00 UTC` | Timestamp, host (`getxobelaeskola.cloud`), path (`/api/notion/sync`), status | Strip query-string secrets and cookies |
| **Next.js Container Logs** | `docker logs getxo-bela-prod` | `2026-12-19 11:14:00` to `11:25:00 UTC` | `[notion/sync]` log lines, timestamps | No env vars, no customer data |
| **Hosting Account / Billing Status** | Hosting provider dashboard | Current | Account/quota/suspension status for `getxobelaeskola.cloud` | No payment/card details |

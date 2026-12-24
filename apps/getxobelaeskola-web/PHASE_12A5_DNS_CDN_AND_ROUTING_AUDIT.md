# PHASE 12A.5 — DNS, CDN AND ROUTING AUDIT

## Findings
1. **Repository Routing Configuration (`docker-compose.yml`):**
   - `docker-compose.yml` (L21, L25) configures Traefik exclusively for `Host(getxobelaeskola.com) || Host(www.getxobelaeskola.com)`.
   - `getxobelaeskola.cloud` does **not** appear in `docker-compose.yml` or `docker-compose.staging.yml`.
2. **Live DNS Lookup:**
   - Attempted read-only `Resolve-DnsName -Name "getxobelaeskola.cloud" -Type A` at `2026-12-20T11:41:47+07:00`.
   - Result: **BLOCKED** in sandbox (`Win32Exception: Access is denied`).
   - Therefore, A/AAAA/CNAME/NS records, CDN proxy status, and origin IP for `getxobelaeskola.cloud` are **NOT TESTED** in this environment.

## Request-Routing Diagram (Verified vs. Unverified)

```text
Supabase pg_net (xbledhifomblirxurtyv)
      |
      v
DNS resolution (getxobelaeskola.cloud) [NOT TESTED - sandbox blocked]
      |
      v
External CDN / WAF / Hosting Layer [UNVERIFIED - no repo config / no logs]
      |  <-- HTTP 402 observed here or at Reverse Proxy (id 2060, 2026-12-19 11:19:44 UTC)
      v
Reverse Proxy (Traefik configured for .com; .cloud routing UNVERIFIED)
      |
      v
Next.js server (getxo-bela-prod:3000) [Not reached or response overridden]
      |
      v
/api/notion/sync -> requireAdmin() -> NotionSyncService
```

## Confidence
- `docker-compose.yml` routing gap for `.cloud`: `CONFIRMED`.
- Live DNS / CDN / WAF path: `NOT TESTED` (blocked in sandbox).

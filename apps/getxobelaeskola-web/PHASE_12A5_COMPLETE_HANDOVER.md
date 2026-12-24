# PHASE 12A.5 — COMPLETE HANDOVER

- **Mission:** Phase 12A.5 — Hosting, Proxy & HTTP 402 Infrastructure Forensic Audit
- **Execution Mode:** READ-ONLY
- **Repository HEAD SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop` branch)
- **Executive Decision:** **BLOCKED** (External DNS/CDN/WAF/Traefik/hosting logs unavailable)
- **Deployment Authorization Status:** DEVELOP deployment **NOT AUTHORIZED**; Production deployment **NOT AUTHORIZED**.

---

# PHASE 12A.5 — INFRASTRUCTURE INVENTORY

- **Mission:** Phase 12A.5 (READ-ONLY Infrastructure Forensic Audit)
- **Repository HEAD SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop` branch)
- **Target Endpoint:** `https://getxobelaeskola.cloud/api/notion/sync`

## Infrastructure Inventory Table

| Component | Exists | Location | Responsibility | Evidence |
|---|---|---|---|---|
| **Traefik Reverse Proxy (Production)** | Confirmed (for `.com`) | `apps/getxobelaeskola-web/docker-compose.yml` (L16–28) | TLS termination (`mytlschallenge`), HTTP→HTTPS redirect, routing `getxobelaeskola.com` / `www.getxobelaeskola.com` to port `3000` | `docker-compose.yml` labels; `n8n_default` external network |
| **Traefik Router (Develop)** | Confirmed (documented) | `PHASE_10F3_TRAEFIK_ISOLATION_AUDIT.md` (L3) | Isolated `getxo-dev` router on port `3000` | `PHASE_10F3_TRAEFIK_ISOLATION_AUDIT.md` |
| **Next.js App Container (Prod)** | Confirmed | `apps/getxobelaeskola-web/docker-compose.yml` (L2–40) | Runs Next.js server (`getxo-bela-prod`) on port `3000` | `docker-compose.yml`, `.github/workflows/deploy-getxobelaeskola.yml` |
| **Next.js App Container (Staging)** | Confirmed | `apps/getxobelaeskola-web/docker-compose.staging.yml` (L2–30) | Loopback-only (`127.0.0.1:3005:3000`), `traefik.enable=false` | `docker-compose.staging.yml` |
| **GitHub Actions CI/CD** | Confirmed | `.github/workflows/deploy-getxobelaeskola.yml`, `deploy-develop.yml` | SSH deployment to VPS (`VPS_HOST`, `VPS_APP_DIR`) | `.github/workflows/` |
| **Domain `getxobelaeskola.cloud` Routing** | Unverified / External | Not in `docker-compose.yml` | Target of Supabase `pg_net` triggers (`https://getxobelaeskola.cloud/api/notion/sync`) | `src/app/api/newsletter/subscribe/route.ts:79`, `src/lib/resend.ts:7`, Phase 12A.4 evidence |
| **Cloudflare / CDN / WAF** | Unverified (external) | No config files in repo | Potential DNS/CDN/WAF in front of `getxobelaeskola.cloud` | Not present in repo; live DNS blocked in sandbox (`Access is denied`) |
| **Nginx / Apache** | Not Found | N/A | N/A | `git grep` found no `nginx.conf` or Apache vhost configs for the app |

## Classification Summary
- **Confirmed:** Traefik + Docker Compose (`getxo-bela-prod`) for `getxobelaeskola.com`, Next.js application server, GitHub Actions SSH deploy.
- **Unverified:** External DNS, CDN/WAF, and reverse proxy/hosting configuration specifically serving `getxobelaeskola.cloud`.

---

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

---

# PHASE 12A.5 — HTTP 402 SOURCE ATTRIBUTION

## Primary Evidence
- **Timestamp:** `2026-12-19 11:19:44 UTC` (Request ID `2060`, trigger `sync_notion_profiles`).
- **Response:** HTTP `402`, `timed_out: false`, `error_message: null`, latency ~1s.

## Layer-by-Layer Attribution

| Layer | Request observed | Response generated | Evidence |
|---|---|---|---|
| **Supabase (`pg_net`)** | Yes (ID `2060`) | Recorded `402` | Phase 12A.4 `net._http_response` evidence |
| **CDN / WAF** | Unknown (`NOT TESTED`) | Unknown | No Cloudflare/WAF logs available in workspace |
| **Reverse Proxy** | Unknown (`NOT TESTED`) | Unknown | No Traefik/proxy access logs for `2026-12-19 11:14–11:25 UTC` |
| **Next.js (`apps/getxobelaeskola-web`)** | Unlikely / Unverified | **No `402` in code** | `src/app/api/notion/sync/route.ts` returns only `401`, `400`, `200`, `500`; `src/lib/auth-guard.ts` returns `401`/`403`; `src/middleware.ts` does not return `402` |
| **External Service** | Unknown (`NOT TESTED`) | Unknown | No upstream billing/auth gateway config in repo |

## Conclusion
- **Next.js Application:** `CONFIRMED` NOT the source of HTTP `402`.
- **Exact Upstream Component:** **UNRESOLVED** (`NOT TESTED`). Without CDN/WAF, reverse proxy, or hosting provider logs for `2026-12-19 11:14:00–11:25:00 UTC`, it is impossible to definitively attribute the `402` to Cloudflare/WAF, a hosting provider billing/quota gate, or a reverse proxy rule.

---

# PHASE 12A.5 — NEXT.JS REQUEST ARRIVAL AUDIT

## Inspected Files
- `apps/getxobelaeskola-web/src/middleware.ts` (L1–80)
- `apps/getxobelaeskola-web/src/app/api/notion/sync/route.ts` (L1–51)
- `apps/getxobelaeskola-web/src/lib/auth-guard.ts` (L1–67)

## Findings
1. **Middleware (`src/middleware.ts`):**
   - L13–21: Requests to `/api/*` bypass `next-intl` locale prefixes via `NextResponse.next()`.
   - L73–80+: Runs `createServerClient` and `supabase.auth.getUser()` using `request.cookies.getAll()`. It does **not** reject unauthenticated `/api/*` requests and does **not** return `402`.
2. **Route Handler (`src/app/api/notion/sync/route.ts`):**
   - L18–19: Calls `await requireAdmin()`. If `authError` is returned, it immediately returns `authError` (`401` or `403`).
   - L21–41: Parses `mode` and `table` from query params or JSON body. Does **not** read or validate any sync secret.
   - L43–49: Calls `NotionSyncService.syncTable()`, returning `200` or `500`.
3. **Authentication Guard (`src/lib/auth-guard.ts`):**
   - L16–21: `checkAuth()` uses `createClient()` (cookie-based SSR client) and `supabase.auth.getUser()`.
   - L43–54: `requireAdmin()` returns `401` (`Perfil no encontrado` / `No session`) when no browser session cookies are present, or `403` if `profile.rol !== 'admin'`.

## Authentication Flow Diagram

```text
Supabase pg_net POST (no browser cookies, secret in query params)
      |
      v
src/middleware.ts (/api/* -> NextResponse.next(), no cookie session, passes through)
      |
      v
src/app/api/notion/sync/route.ts (POST)
      |
      v
requireAdmin() -> checkAuth() -> supabase.auth.getUser() (cookies empty)
      |
      v
Returns HTTP 401 {"error": "No session"} (NEVER 402; query secret ignored)
```

## Confidence
- `CONFIRMED` by static source inspection.

---

# PHASE 12A.5 — SUPABASE TO APPLICATION AUTHENTICATION AUDIT

## Compatibility Matrix

| Security property | Current implementation | Evidence | Assessment |
|---|---|---|---|
| **Trigger authentication** | Sends secret in HTTP query parameters | Phase 12A.4 findings | Incompatible with endpoint |
| **Endpoint authentication** | `requireAdmin()` via Supabase cookie session | `src/lib/auth-guard.ts:16-54`, `route.ts:18` | Requires browser admin session |
| **Shared authentication mechanism** | None | `route.ts` does not read any query-param secret | **INCOMPATIBLE** (trigger will always get `401` if it reaches Next.js) |
| **Replay protection** | None | No timestamp/nonce validation in `route.ts` | Missing |
| **Secret storage** | Trigger secret in DB; app has no consumer | `route.ts` | Unused by app |
| **Secret exposure** | Query-string secret logged in proxy/CDN URLs | Standard HTTP URL logging | High risk if transmitted |
| **Unauthorized request rejection** | `requireAdmin()` returns `401`/`403` | `src/lib/auth-guard.ts:46,50` | Works for browsers, blocks `pg_net` |

## Conclusion
- `CONFIRMED`: The Supabase `pg_net` trigger authentication mechanism (query-parameter secret, no cookies) is **fundamentally incompatible** with `/api/notion/sync` (`requireAdmin()`). Even if HTTP `402` is resolved upstream, requests will fail with HTTP `401` at Next.js.

---

# PHASE 12A.5 — HTTP STATUS TRANSFORMATION AUDIT

## Scope
Investigate whether an intermediate layer transforms an upstream status (`401`, `403`, `429`, `500`) into `402`.

## Findings
- **Next.js Application:** `CONFIRMED` no status transformation to `402` in `src/middleware.ts`, `src/app/api/notion/sync/route.ts`, or `src/lib/auth-guard.ts`.
- **Traefik (`docker-compose.yml`):** `CONFIRMED` no `errors` middleware or status-rewriting labels in `docker-compose.yml` (L16–28).
- **External CDN / WAF / Hosting Provider:** `NOT TESTED`. No configuration files or response-transformation rules for `getxobelaeskola.cloud` exist in the repository, and no operator logs are available.

## Conclusion
- `401 → 402`, `403 → 402`, `429 → 402`, `500 → 402` transformations: **NOT TESTED** (external proxy/CDN/hosting configs and logs unavailable).

---

# PHASE 12A.5 — INFRASTRUCTURE CHANGE TIMELINE

## Git History Findings
Inspected `git log` for `docker-compose.yml`, `src/app/api/notion/sync/route.ts`, and `src/middleware.ts`:
- `0c536fd5` — `feat: update translations, components, and pages for getxobelaeskola web app deployment`
- `dce6f2e4` — `Bypass Supabase getUser check in middleware for static landing page routes to eliminate 1s TTFB server latency`
- `1d358722` — `Update project files and assets`
- `38e66899` — `feat(guarda-material,courses): update material storage page, shorten windsurf subtitles, fix 150 EUR price`

## Activity Correlation
- **February 2026 / June 8, 2026 / September 26, 2026 / December 19, 2026:** No infrastructure/proxy configuration changes for `getxobelaeskola.cloud` were found in the repository's `docker-compose.yml` or `route.ts` history for these dates.
- **1,545 reservation requests in 22 minutes:** Cannot be attributed to a repository-tracked infrastructure change; requires external hosting/CDN/WAF/DB logs (`NOT TESTED`).

---

# PHASE 12A.5 — PRODUCTION IMPACT ASSESSMENT

## Stage-by-Stage Verification

| Stage | Status | Evidence |
|---|---|---|
| 1. Database transaction success | **Verified** | Triggers fired (`sync_notion_profiles`, `sync_notion_reservations`, `sync_notion_courses`) |
| 2. Trigger execution | **Verified** | 2,169 `pg_net` requests recorded in Supabase |
| 3. HTTP request submission | **Verified** | Request ID `2060` sent to `https://getxobelaeskola.cloud/api/notion/sync` |
| 4. HTTP response | **Verified (Failure)** | HTTP `402` recorded at `2026-12-19 11:19:44 UTC` |
| 5. Next.js request processing | **Not Reached / Blocked** | Even if reached, `requireAdmin()` would return `401` |
| 6. Notion API execution | **Not Executed** | `NotionSyncService` never invoked by trigger |
| 7. Notion data persistence | **Not Executed** | No trigger-driven updates reached Notion |

## Operational Impact
- **Stale Notion profiles, missing reservation updates, and missing course updates:** `HIGH` likelihood, as all 2,169 recorded trigger requests failed to complete synchronization.
- **Database integrity:** Unaffected (local PostgreSQL transactions committed normally).

---

# PHASE 12A.5 — OPERATOR EVIDENCE REQUEST

To definitively attribute HTTP `402` and verify the `getxobelaeskola.cloud` request path, the operator must provide the following minimal, non-sensitive evidence:

| Evidence | Where to obtain it | Time range | Required fields | Sensitive data restrictions |
|---|---|---|---|---|
| **DNS Records** | DNS provider / `dig getxobelaeskola.cloud` | Current | `A`, `AAAA`, `CNAME`, `NS` records, proxy status | None |
| **CDN / WAF Events** | Cloudflare (if used) | `2026-12-19 11:14:00` to `11:25:00 UTC` | Timestamp, HTTP status (`402`), WAF rule ID / action, Ray ID | No auth headers, no request bodies, no PII |
| **Reverse Proxy Logs** | VPS Traefik / Nginx access logs | `2026-12-19 11:14:00` to `11:25:00 UTC` | Timestamp, host (`getxobelaeskola.cloud`), path (`/api/notion/sync`), status | Strip query-string secrets and cookies |
| **Next.js Container Logs** | `docker logs getxo-bela-prod` | `2026-12-19 11:14:00` to `11:25:00 UTC` | `[notion/sync]` log lines, timestamps | No env vars, no customer data |
| **Hosting Account / Billing Status** | Hosting provider dashboard | Current | Account/quota/suspension status for `getxobelaeskola.cloud` | No payment/card details |

---

# PHASE 12A.5 — RECOMMENDED SYNCHRONIZATION ARCHITECTURE

*(Design only — no implementation authorized)*

## Core Design Principles
1. **Decouple Machine-to-Machine (M2M) from Browser Admin Auth:**
   - Keep `/api/notion/sync` (or a dedicated `/api/webhooks/notion-sync`) separate from `requireAdmin()` cookie sessions.
2. **HMAC-SHA256 Request Signing + Replay Protection:**
   - Headers: `X-Sync-Signature` (HMAC-SHA256 of `timestamp + "." + rawBody`), `X-Sync-Timestamp` (reject if >300s skew), `X-Sync-Event-Id` (UUID for idempotency).
   - **Trade-off:** Requires `pgcrypto` in PostgreSQL to compute HMAC, but eliminates query-string secret exposure in proxy/CDN logs.
3. **Environment Isolation:**
   - Separate `NOTION_SYNC_HMAC_SECRET` per environment (Production vs. DEVELOP), with an explicit `NOTION_SYNC_ENABLED=false` kill-switch in DEVELOP.
4. **Reliability & Dead-Letter Handling:**
   - Persist failed sync events in a `notion_sync_queue` table with `attempts`, `last_error`, and `status` (`pending`, `completed`, `dead_letter`) for bounded retries.

---

# PHASE 12A.5 — EXECUTIVE REPORT

- **Standard Followed:** `PROJECT_AGENT_WORKING_RULES.md` inspected and followed.
- **Repository HEAD SHA:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac` (`develop` branch).
- **Final Decision Gate:** **BLOCKED** (Essential external infrastructure logs—DNS/CDN/WAF/Traefik/hosting—are unavailable in the read-only workspace, and live DNS lookup is blocked by the sandbox).

## Key Answers
1. **Did the request reach the CDN?** Unknown (`NOT TESTED` — no Cloudflare/CDN logs).
2. **Did the request reach the reverse proxy?** Unknown (`NOT TESTED` — no Traefik/proxy logs).
3. **Did the request reach Next.js?** Unlikely / Unverified (`NOT TESTED` — no container logs; `docker-compose.yml` only routes `.com`, not `.cloud`).
4. **Did `requireAdmin()` execute?** No evidence of execution; if reached, it would return `401`, not `402`.
5. **Did the application return a response?** `CONFIRMED` Next.js code cannot return `402`.
6. **Which component generated HTTP 402?** **UNRESOLVED** (External CDN/WAF, hosting provider, or reverse proxy).
7. **Is Supabase trigger auth compatible with the endpoint?** **NO (`CONFIRMED`)** — Trigger sends a query-string secret without cookies; `requireAdmin()` requires a browser session cookie.
8. **Evidence of hosting billing/quota restriction?** `NOT TESTED` (no hosting dashboard access).
9. **Evidence of WAF/CDN restriction?** `NOT TESTED` (no CDN/WAF logs).
10. **Minimum operator evidence required?** DNS records for `getxobelaeskola.cloud`, CDN/WAF + reverse proxy + Next.js logs for `2026-12-19 11:14–11:25 UTC`, and hosting account status.

## Project Progress Report

| Workstream | Completion |
|---|---:|
| Infrastructure inventory | 100% |
| DNS/CDN/routing | 50% (blocked on live DNS) |
| HTTP 402 attribution | 50% (app cleared; upstream blocked) |
| Next.js request arrival | 100% |
| Authentication investigation | 100% |
| HTTP status transformation | 50% (app/Traefik cleared; upstream blocked) |
| Infrastructure change timeline | 100% |
| Production impact | 100% |
| Operator evidence requirements | 100% |
| Future architecture | 100% |
| Documentation | 100% |

- **Phase 12A.5 Overall Completion:** 86% (code/repo audit complete; external infra blocked)
- **Overall Engineering Completion:** 78% (inherited; not inflated)
- **Production Security Certification:** 0%
- **Estimated Engineering Hours Remaining:** 4–8 hours (once operator provides logs + M2M auth remediation is authorized)
- **Estimated Operator Effort Required:** 30–60 minutes to export DNS, proxy/CDN logs, and hosting status.

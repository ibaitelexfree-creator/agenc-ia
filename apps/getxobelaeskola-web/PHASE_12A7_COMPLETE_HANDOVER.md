# PHASE 12A.7 — COMPLETE HANDOVER

- **Mission:** Phase 12A.7 — Real Domain, DNS & Notion Webhook Routing Forensic Audit
- **Execution Mode:** READ-ONLY
- **Repository Branch & HEAD SHA:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`
- **Final Decision Gate:** **CONDITIONAL PASS**
- **Deployment Authorization Status:** DEVELOP deployment **NOT AUTHORIZED**; Production deployment **NOT AUTHORIZED**.

---

# PHASE 12A.7 — DOMAIN REFERENCE INVENTORY

## Objective
Inventory all occurrences of `getxobelaeskola.cloud`, `getxobelaeskola.com`, `develop.controlmanager.cloud`, `vercel.app`, and `notion/sync` across the repository.

## Domain Reference Inventory

| Domain / Pattern | File & Line(s) | Classification | Hardcoded / Dynamic | Used By |
|---|---|---|---|---|
| `getxobelaeskola.com` | `apps/getxobelaeskola-web/docker-compose.yml:10,21,25` | **Active** (Production Traefik & `NEXT_PUBLIC_APP_URL` fallback) | Dynamic (`${NEXT_PUBLIC_APP_URL:-...}`) / Hardcoded Traefik Host | Production |
| `getxobelaeskola.com` | `.github/workflows/deploy-develop.yml:143` | **Active** (Production isolation guard) | Hardcoded pattern | CI/CD |
| `develop.controlmanager.cloud` | `src/app/api/auth/callback/route.test.ts:221,224,245,277,293-322` | **Active** (DEVELOP OAuth/logout tests) | Test fixtures | DEVELOP |
| `getxobelaeskola.cloud` | `next.config.mjs:60,99,101` | **Historical / Legacy** (`frame-ancestors` & `images.remotePatterns`) | Hardcoded | Next.js config |
| `getxobelaeskola.cloud` | `src/app/[locale]/experiences/page.tsx:50`, `rental/page.tsx:70` | **Historical / Legacy** (`NEXT_PUBLIC_APP_URL` fallback) | Fallback | SEO metadata |
| `getxobelaeskola.cloud` | `src/app/[locale]/home-1..13/page.tsx`, `messages/*.json`, `public/llms.txt` | **Historical / Legacy** | Hardcoded | Content/SEO |
| `getxobelaeskola.cloud` | `src/lib/api-headers.ts:9,31`, `src/lib/api.test.ts:89`, `src/app/sitemap.test.ts:85-86` | **Historical / Legacy** (CORS & test defaults) | Hardcoded | API headers / Tests |
| `getxobelaeskola.cloud` | `src/app/api/newsletter/subscribe/route.ts:79`, `src/lib/resend.ts:7` | **Historical / Legacy** | Hardcoded / Fallback | Email templates |
| `notion/sync` | `src/app/api/notion/sync/route.ts:48` | **Active** | Route path | Next.js API |
| `admin/notion/sync` | `src/components/staff/StaffClient.tsx:234` | **Active** | Fetch path | Staff UI |
| `vercel.app` | No active occurrences found in `apps/getxobelaeskola-web/` | **Deprecated / Removed** | N/A | N/A |

## Confidence
- `STATIC SOURCE VERIFIED` (`CONFIRMED`).

---

# PHASE 12A.7 — PRODUCTION AND DEVELOP DNS AUDIT

## Objective
Verify DNS records (`A`, `AAAA`, `CNAME`, `NS`) for `getxobelaeskola.com`, `develop.controlmanager.cloud`, and `getxobelaeskola.cloud` using passive, read-only DNS lookups.

## Findings
- **Sandbox Network Restriction:** Passive DNS queries (`Resolve-DnsName`) are **BLOCKED** in the sandbox (`Win32Exception: Access is denied`).
- **Status:**
  - `getxobelaeskola.com`: `BLOCKED` (cannot verify live A/AAAA/CNAME/NS records).
  - `develop.controlmanager.cloud`: `BLOCKED` (cannot verify live A/AAAA/CNAME/NS records).
  - `getxobelaeskola.cloud`: `BLOCKED` (cannot verify live resolution or ownership).

## Limitations & Recommendations
- Operator must run `dig +short A AAAA CNAME NS <domain>` externally for all three domains.

---

# PHASE 12A.7 — HOSTING ARCHITECTURE RECONSTRUCTION

## Production (`getxobelaeskola.com`)
- **Verified (`STATIC SOURCE VERIFIED`):** Hostinger VPS running Docker Compose (`apps/getxobelaeskola-web/docker-compose.yml`), Next.js container `getxo-bela-prod` on port `3000`, Traefik reverse proxy (`web`, `websecure`, `mytlschallenge`, `n8n_default` network) routing `getxobelaeskola.com` and `www.getxobelaeskola.com`.
- **CI/CD:** `.github/workflows/deploy-getxobelaeskola.yml` deploys via SSH to `VPS_HOST`.

## Development (`develop.controlmanager.cloud`)
- **Verified (`STATIC SOURCE VERIFIED`):** `.github/workflows/deploy-develop.yml` deploys `develop` branch to an isolated `getxo-develop` directory on the VPS using `../.env.develop` (strictly isolated from `../.env.production`).
- **Traefik:** `PHASE_10F3_TRAEFIK_ISOLATION_AUDIT.md` documents isolated `getxo-dev` router.

## Limitations
- Live VPS container state and live DNS for `.com` and `develop.controlmanager.cloud` are `NOT TESTED` (no SSH/network access).

---

# PHASE 12A.7 — SUPABASE NOTION TRIGGER ENDPOINT AUDIT

## Objective
Document the Supabase PostgreSQL triggers targeting `/api/notion/sync` based on Phase 12A.4–12A.6 evidence.

## Findings (`OPERATOR-SUPPLIED VERIFIED` from Phase 12A.4)
- **Production Project:** `xbledhifomblirxurtyv`
- **Observed Triggers:** `sync_notion_reservations` (1,545 requests), `sync_notion_profiles` (616 requests), `sync_notion_courses` (8 requests). Total: 2,169 `pg_net` requests.
- **Destination URL:** `https://getxobelaeskola.cloud/api/notion/sync` (obsolete/unrecognized `.cloud` domain, **does NOT match** confirmed production domain `https://getxobelaeskola.com`).
- **HTTP Method & Auth:** `POST` with synchronization secret in URL query parameters (`[REDACTED]`).
- **Origin:** Configured directly in the production Supabase database trigger/function definitions (not in `docker-compose.yml`).

## Limitations
- Exact SQL definitions for `actividades`, `embarcaciones`, `habilidades`, and `instructores` triggers were not re-queried (no live DB mutation/export).

---

# PHASE 12A.7 — NOTION AUTHENTICATION COMPATIBILITY

## Findings (`STATIC SOURCE VERIFIED`)
- **Endpoint:** `apps/getxobelaeskola-web/src/app/api/notion/sync/route.ts` (L18–19) calls `await requireAdmin()`.
- **Guard:** `apps/getxobelaeskola-web/src/lib/auth-guard.ts` (L16–54) uses cookie-based `supabase.auth.getUser()`.
- **Compatibility:** **INCOMPATIBLE**. Supabase `pg_net` triggers send a query-parameter secret without browser cookies; `route.ts` ignores query-parameter secrets and `requireAdmin()` returns `401` when cookies are absent.

---

# PHASE 12A.7 — HTTP 402 ROOT CAUSE ASSESSMENT

## Evidence Baseline
- 2,169 recorded `pg_net` requests; 1 visible response (ID `2060`, HTTP `402`, `timed_out = false`, `error_msg = null`). Remaining 2,168 responses are `UNKNOWN`.
- Target URL: `https://getxobelaeskola.cloud/api/notion/sync` (unrecognized/obsolete `.cloud` domain).

## Hypothesis Evaluation

| Possibility | Supporting Evidence | Contradicting Evidence | Missing Evidence | Confidence | Verification Required |
|---|---|---|---|---|---|
| **A. Incorrect/obsolete domain (`.cloud`)** | `.cloud` is not in `docker-compose.yml`; operator states `.cloud` is not a recognized app domain | None | DNS & HTTP response headers from `.cloud` | `HIGH` (as routing target) | Operator `dig` + `curl -I` |
| **B. DNS/domain ownership issue** | `.cloud` is unrecognized | `timed_out = false`, `error_msg = null` (it resolved and answered `402`) | Registrar/WHOIS/DNS records | `MEDIUM` | Operator `dig` / WHOIS |
| **C. Hosting/upstream infra response** | HTTP `402` returned in ~1s | `402` alone does not prove billing | Hosting/proxy logs for `.cloud` | `MEDIUM` | Operator hosting/proxy check |
| **D. Next.js application response** | None | `route.ts`, `middleware.ts`, `auth-guard.ts` never return `402` | Container logs | `RULED OUT` | N/A |
| **E. Authentication incompatibility** | `requireAdmin()` rejects `pg_net` | Returns `401`, not `402` | Container logs | `RULED OUT` (for `402`) | N/A |
| **F. External Notion integration failure** | None | App never reached | Notion API logs | `UNLIKELY` | N/A |

## Conclusion
- Next.js is `RULED OUT` for HTTP `402`. The obsolete/unrecognized `.cloud` domain is `HIGHLY LIKELY` the reason requests never reached `getxobelaeskola.com`, though the exact upstream component returning `402` on `.cloud` remains `NOT TESTED`.

---

# PHASE 12A.7 — CLOUDFLARE AND VERCEL DEPENDENCY AUDIT

## Findings (`STATIC SOURCE VERIFIED`)
- **Cloudflare:** No Cloudflare API proxy, WAF, or Tunnel configuration exists in `apps/getxobelaeskola-web/`. Only `cdnjs.cloudflare.com` is referenced in map components (`NauticalMap.tsx`, `NavigationMap.tsx`, `Map.tsx`) for Leaflet marker assets. This aligns with the operator's understanding that Cloudflare is not proxying application API traffic.
- **Vercel:** Zero active `vercel.app` or Vercel deployment dependencies remain in `apps/getxobelaeskola-web/`. Production deploys to Hostinger VPS via `.github/workflows/deploy-getxobelaeskola.yml`.

---

# PHASE 12A.7 — SECURITY AND OPERATIONAL RISK ASSESSMENT

## Findings
1. **Data Exfiltration / Unrecognized Domain Risk (`CRITICAL`):** Supabase production triggers are sending `POST` requests—including a synchronization secret in the URL query string—to `https://getxobelaeskola.cloud/api/notion/sync`, a domain the operator does not recognize.
2. **Compromised Secret:** The synchronization secret transmitted in those URLs must be treated as compromised and rotated once remediation is authorized.
3. **Sync Failure:** Notion synchronization is non-functional for trigger-driven updates.

---

# PHASE 12A.7 — REMEDIATION OPTIONS AND IMPLEMENTATION PLAN

*(Design only — no implementation authorized)*

1. **Immediate Containment (Operator):** Disable or pause the production Supabase `pg_net` Notion triggers targeting `https://getxobelaeskola.cloud/api/notion/sync` and rotate the compromised sync secret.
2. **Target Endpoint:** Update production triggers to target `https://getxobelaeskola.com/api/webhooks/notion-sync` (and `https://develop.controlmanager.cloud/api/webhooks/notion-sync` for DEVELOP, disabled by default).
3. **M2M Authentication:** Implement HMAC-SHA256 (`X-Sync-Signature`, `X-Sync-Timestamp`, `X-Sync-Event-Id`) instead of query-string secrets or `requireAdmin()` browser cookies.
4. **Legacy Cleanup:** Replace remaining `getxobelaeskola.cloud` fallbacks in `next.config.mjs`, `src/lib/api-headers.ts`, and page metadata with `getxobelaeskola.com`.

---

# PHASE 12A.7 — EXECUTIVE REPORT

- **Standard Followed:** `PROJECT_AGENT_WORKING_RULES.md` inspected and followed.
- **Repository Branch & HEAD SHA:** `develop` @ `ec62ecd268ecbaade42fe37dd5355448c4b80cac`.
- **Final Decision Gate:** **CONDITIONAL PASS** (Repository domain inventory, hosting reconstruction, Cloudflare/Vercel dependency audit, and authentication incompatibility are `STATIC SOURCE VERIFIED`; live DNS and external `.cloud` HTTP `402` origin remain `BLOCKED` in sandbox).

## Final Progress Report

| Workstream | Completion |
|---|---:|
| Domain inventory | 100% |
| DNS verification | 0% (`BLOCKED` in sandbox) |
| Hosting reconstruction | 90% (`STATIC SOURCE VERIFIED`) |
| Supabase trigger investigation | 85% (based on Phase 12A.4 SQL evidence) |
| Notion authentication analysis | 100% |
| HTTP 402 investigation | 60% (Next.js `RULED OUT`, `.cloud` routing gap `CONFIRMED`, `.cloud` `402` origin `NOT TESTED`) |
| Security review | 100% |
| Documentation | 100% |
| **Phase 12A.7 Completion** | **79%** |

- **Overall Engineering Progress:** **78%** (inherited; not inflated)
- **Production Security Certification:** **0%**
- **Estimated Remaining Engineering Hours:** 4–8 hours
- **Implementation Safe to Begin?** **NO** — Operator must first authorize trigger containment, secret rotation, and M2M webhook remediation.
- **Recommended Next Mission:** **Phase 12A.8 — Authorized Notion Trigger Containment & M2M Webhook Remediation**.

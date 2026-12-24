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

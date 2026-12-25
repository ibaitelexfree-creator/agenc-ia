# Final Security, OAuth Isolation & Performance Closure Report (`develop`)

- **Target Repository Root:** `c:\Users\User\Desktop\agenc-ia`
- **Application Directory:** `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web`
- **Target Branch / Baseline `HEAD`:** `develop` (`67cd871eef129b3e63f4c139e5d22f76bb5f74f6`)
- **Execution Mode:** `DEVELOP ONLY` — local implementation, regression testing, and static/local validation (no deployments, SSH, VPS mutations, container restarts, ACL edits, or external dashboard mutations)
- **Date:** `2026-12-15`
- **Final Decision Gate:** **CONDITIONAL PASS**

---

## A. Executive Summary

This pass remediates three critical `develop`-environment risks in `apps/getxobelaeskola-web` and its `develop` CI/Docker pipeline while strictly preserving production configuration and all pre-existing workspace work:

1. **R1 — Supabase Environment Isolation (`develop`):** Eliminated hardcoded production Supabase fallbacks (`xbledhifomblirxurtyv`) in `next.config.mjs` and `src/app/api/notion/sync/route.ts`, removed placeholder `.env.local` generation and unvalidated build arguments in `Dockerfile.develop` / `docker-compose.develop.yml`, added non-`source` pre-flight validation of `../.env.develop` in `.github/workflows/deploy-develop.yml`, and introduced `src/lib/supabase/env-validation.mjs` (plus `.d.ts`) enforced across `next.config.mjs`, `client.ts`, `server.ts`, `admin.ts`, and `src/app/api/certificates/verify/[hash]/route.ts`.
2. **R2 — Google OAuth Environment Isolation (`develop`):** Fixed the `NODE_ENV=production` redirect hijack in `src/lib/security/origin-resolver.ts` (`getPublicOrigin`) that previously forced `develop` logins back to `https://getxobelaeskola.com`, and replaced hardcoded `https://getxobelaeskola.cloud` and unsafe `.includes('localhost')` checks across `GoogleAuthButton.tsx`, `RegisterForm.tsx`, and `ForgotPasswordClient.tsx` with `src/lib/auth/oauth-redirect.ts` (`resolveClientAppUrl`, `buildAuthCallbackUrl`, `buildRedirectCookieOptions`).
3. **R3 — Asset Cache Policy & Streaming Compatibility (`develop`):** Replaced erroneous `immutable` headers on unhashed/mutable `/images/_r/:path*` and `/videos/:path*` paths in `next.config.mjs` with bounded caching (`public, max-age=604800, stale-while-revalidate=86400`), added explicit `public, max-age=0, must-revalidate` for `/sw.js`, left `/_next/static/:path*` native immutable caching intact, kept `/:path*` free of public `Cache-Control`, and preserved Traefik binary media compression exclusions (`video/mp4,video/webm,image/webp,image/avif`) for HTTP Range requests.

Work was executed via a **Coordinator + 4 Specialized Milestones** structure with disjoint file ownership:
- **M1 (Supabase Isolation):** `env-validation.mjs`, `.d.ts`, `next.config.mjs` (`env`), Supabase clients, API routes, and `develop` Docker/CI files.
- **M2 (OAuth Isolation):** `oauth-redirect.ts`, `origin-resolver.ts`, and auth client components.
- **M3 (Asset Cache Policy):** `next.config.mjs` (`ASSET_CACHE_POLICIES`, `buildAssetHeaders`, `headers()`).
- **M4 & Gates (QA, Regression Suites, Gate 1 & Gate 2):** Added 36 passing regression tests across 3 new suites, verified 65/65 focused tests and 500/520 full-suite tests (`0` regressions vs baseline), passed Gate 1 (`CONDITIONAL PASS`), Gate 2 Cold-Start Review (`PASS`), and Gate 2 Empirical Challenge (`PASS`).

**Overall Status:** **CONDITIONAL PASS** — all implemented code, static checks, `src/` TypeScript checks (`0` errors), M1–M4 ESLint checks (`0` errors), and regression suites passed; local clean `.next` build and `next lint` are blocked in this Windows sandbox by pre-existing `RX`-only ACLs on `.next` and `tsconfig.tsbuildinfo` (plus local `.env.local` holding production Supabase keys, which R1 intentionally rejects under `APP_ENV=develop`), and external Google Cloud / DEVELOP Supabase OAuth console entries require manual operator verification.

---

## B. Supabase Security (R1)

### B.1 Root Causes Eliminated

| Location | Pre-Fix Vulnerability | Remediation Implemented |
| --- | --- | --- |
| `next.config.mjs` | Hardcoded fallback to `https://xbledhifomblirxurtyv.supabase.co` and production anon JWT in `env` | Removed all production fallbacks; exported `createNextConfig(env, { phase })` wired to `resolveNextPublicSupabaseEnv(env, { isBuildPhase })` |
| `Dockerfile.develop` | `ARG -> ENV` allowed empty build args (`""`) while overwriting `.env.local` with `placeholder` values and running `next build` unvalidated | Removed placeholder `.env.local` creation; added `ARG APP_ENV=develop` / `ENV NEXT_PUBLIC_APP_ENV=${APP_ENV}`; removes container `.env*` files inside `builder` `RUN` and executes `assertValidDevelopSupabaseEnv(process.env)` before `npm run build` |
| `docker-compose.develop.yml` | Passed `${NEXT_PUBLIC_SUPABASE_URL}` and `${NEXT_PUBLIC_SUPABASE_ANON_KEY}` without `:?` enforcement or `APP_ENV=develop` | Enforced `${VAR:?...}` required build-arg syntax and set `APP_ENV: develop` / `NEXT_PUBLIC_APP_ENV=develop` |
| `.github/workflows/deploy-develop.yml` | Verified `../.env.develop` existence/symlink isolation only; did not validate contents or project ref before `docker compose --build` | Added safe `awk`-based extraction (never `source`-ing `.env.develop`, no `set -x`, no secret logging), rejects `xbledhifomblirxurtyv`, and runs `assertValidDevelopSupabaseEnv` (with `node:22-alpine` fallback) before build |
| `src/app/api/notion/sync/route.ts` | Hardcoded fallback `process.env.SUPABASE_URL \|\| 'https://xbledhifomblirxurtyv.supabase.co'` | Uses `process.env.SUPABASE_URL \|\| process.env.NEXT_PUBLIC_SUPABASE_URL \|\| ''`, returns `500` JSON `{ error: 'Supabase configuration missing' }` if empty or if `isDevelopTarget` sees `xbledhifomblirxurtyv` |
| `src/app/api/certificates/verify/[hash]/route.ts` | Instantiated `@supabase/supabase-js` `createClient(...)` directly, bypassing `admin.ts` | Delegated to `createAdminClient()` from `../../../../../lib/supabase/admin` |
| `src/lib/supabase/{client.ts, server.ts, admin.ts}` | Unconditionally fell back to `'https://placeholder.supabase.co'` / `'placeholder'` | Enforced DEVELOP isolation guards (`assertValidDevelopSupabaseEnv` / runtime `SUPABASE_SERVICE_ROLE_KEY` check) when `isDevelopTarget(...)` and not test mode |

### B.2 Validation Contract (`src/lib/supabase/env-validation.mjs` & `.d.ts`)

- **`isDevelopTarget(env)`:** Normalizes `APP_ENV`, `DEPLOY_ENV`, `NEXT_PUBLIC_APP_ENV`, `GITHUB_REF_NAME`, and `VERCEL_GIT_COMMIT_REF` (`.trim().toLowerCase() === 'develop'`) and checks whether `NEXT_PUBLIC_APP_URL` has a hostname starting with `develop.`.
- **Client-Bundle Inlining Rule:** Client-imported `src/lib/supabase/client.ts` reads `process.env.NEXT_PUBLIC_APP_ENV`, `process.env.NEXT_PUBLIC_APP_URL`, `process.env.NEXT_PUBLIC_SUPABASE_URL`, and `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY` via literal static property accesses and passes a plain object (never passing `process.env` directly).
- **`extractSupabaseProjectRef(supabaseUrl)`:** Requires `https:`, `*.supabase.co` hostname, no placeholder substring, no credentials, no port, no query/hash, and root-only pathname (`''` or `'/'`).
- **`decodeSupabaseJwtPayload(token)`:** Validates 3 dot-separated base64url segments, uses `Buffer.from(..., 'base64url')` in Node.js with a browser-safe `atob` + `Uint8Array` + `TextDecoder('utf-8', { fatal: true })` fallback when `Buffer` is `undefined`, and accepts only plain JSON objects.
- **`validateDevelopSupabaseEnv` / `assertValidDevelopSupabaseEnv`:** Rejects missing/empty/placeholder URLs or anon keys, rejects `FORBIDDEN_PROD_SUPABASE_REF` (`xbledhifomblirxurtyv`) in URL, anon JWT `ref`, or service-role JWT `ref`, and enforces exact `jwtRef === urlRef` matching without ever echoing raw tokens or secrets in error messages.
- **`admin.ts` Build vs. Runtime Distinction:** During `NEXT_PHASE === 'phase-production-build'`, `admin.ts` enforces a valid non-production DEVELOP `NEXT_PUBLIC_SUPABASE_URL` while allowing `SUPABASE_SERVICE_ROLE_KEY` to be omitted if unused at build time; at DEVELOP runtime (`NEXT_PHASE !== 'phase-production-build'`), missing, empty, `'placeholder'`, prod-ref, or mismatched `SUPABASE_SERVICE_ROLE_KEY` throws immediately.

### B.3 Production Preservation & Live Rejection Proof

- **Protected Production Files Untouched:** `../../Dockerfile`, `../../docker-compose.yml`, `../../.github/workflows/deploy-getxobelaeskola.yml`, `docker-compose.yml`, and `docker-compose.staging.yml` have `0` modifications (`git diff` empty).
- **Live Next.js Build Isolation Proof:** Executing `NEXT_TELEMETRY_DISABLED=1 APP_ENV=develop npx next build` locally against `.env.local` (which holds production keys) failed immediately at `loadConfig -> createNextConfig -> assertValidDevelopSupabaseEnv` with exit code `1` and secret-free error:
  `Error: [DEVELOP SUPABASE ISOLATION] Forbidden production Supabase project reference 'xbledhifomblirxurtyv' detected in NEXT_PUBLIC_SUPABASE_URL for DEVELOP build. Forbidden production Supabase project reference 'xbledhifomblirxurtyv' detected in NEXT_PUBLIC_SUPABASE_ANON_KEY for DEVELOP build. Forbidden production Supabase project reference 'xbledhifomblirxurtyv' detected in SUPABASE_SERVICE_ROLE_KEY for DEVELOP build.`

---

## C. Google OAuth (R2)

### C.1 Complete Traced Flow & Root Cause

1. **Initiation (`GoogleAuthButton.tsx`, `RegisterForm.tsx`, `ForgotPasswordClient.tsx`):**
   - Previously, `GoogleAuthButton.tsx` hardcoded `appUrl = 'https://getxobelaeskola.cloud'` for all non-localhost, non-Capacitor browsers, used unsafe `.includes('localhost')` (vulnerable to `localhost.attacker.com`), and kept an unused `nextPath` variable. `RegisterForm.tsx` and `ForgotPasswordClient.tsx` also retained `getxobelaeskola.cloud` Capacitor fallbacks.
2. **Supabase OAuth Exchange -> `/api/auth/callback` (`src/app/api/auth/callback/route.ts`):**
   - Exchanges the authorization `code` via `supabase.auth.exchangeCodeForSession(code)` and computes the redirect target origin via `getPublicOrigin(request)` in `src/lib/security/origin-resolver.ts`.
3. **Critical Root Cause in `origin-resolver.ts`:**
   - Because `Dockerfile.develop` and `docker-compose.develop.yml` execute Next.js with `NODE_ENV=production`, `getPublicOrigin(request)` previously returned `CANONICAL_PROD_ORIGIN` (`https://getxobelaeskola.com`) unconditionally whenever `NODE_ENV === 'production'`, silently redirecting `develop` logins (`https://develop.controlmanager.cloud`) to production after `/api/auth/callback`.

### C.2 Implemented Fixes

- **New Shared Client Helper (`src/lib/auth/oauth-redirect.ts`):**
  - Reads `process.env.NEXT_PUBLIC_APP_URL`, `process.env.NEXT_PUBLIC_APP_ENV`, and `process.env.NEXT_PUBLIC_SITE_URL` via literal static accesses for Next.js client inlining.
  - `isLocalhostHostname` enforces exact equality (`localhost`, `127.0.0.1`, `[::1]`) — rejecting `localhost.attacker.com`.
  - `resolveClientAppUrl` keeps web browser OAuth same-origin (`window.location.origin` on `https://develop.controlmanager.cloud`, `https://develop.getxobelaeskola.cloud`, `https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`) so PKCE code-verifier cookies and `/api/auth/callback` stay aligned; resolves Capacitor/file webviews from `NEXT_PUBLIC_APP_URL` (throwing in `develop` if missing, or falling back to `CANONICAL_PROD_ORIGIN` in production).
  - `buildAuthCallbackUrl` and `buildRedirectCookieOptions` centralize callback URL construction and `sb-redirect-to` cookie attributes (`Secure` only on `https:`, omitting `domain` on localhost/apex).
- **Updated Auth Components:** `GoogleAuthButton.tsx` (also removing unused `nextPath`), `RegisterForm.tsx`, and `ForgotPasswordClient.tsx` now delegate to `oauth-redirect.ts` with zero hardcoded `getxobelaeskola.cloud` references.
- **Hardened Server Origin Resolver (`src/lib/security/origin-resolver.ts`):**
  - `normalizeAllowedOrigin(rawUrl, { allowHttpLocalhost })` rejects credentials, invalid URLs, and plain `http:` unless `allowHttpLocalhost: true` with `localhost`/`127.0.0.1`.
  - In `NODE_ENV === 'production'` (covering both PROD and DEVELOP containers), `getPublicOrigin(request)` accepts **only** an `https:` origin from `NEXT_PUBLIC_APP_URL` (`allowHttpLocalhost: false`, preventing `http://localhost` downgrade in production), ignores spoofed `Host`, `Origin`, `X-Forwarded-Host`, and `X-Forwarded-Proto` headers, and falls back to `CANONICAL_PROD_ORIGIN` (`https://getxobelaeskola.com`).
  - In `NODE_ENV !== 'production'`, preserves the strict `localhost:3000` / `127.0.0.1:3000` whitelist and `NEXT_PUBLIC_APP_URL` with `allowHttpLocalhost: true`.

### C.3 External OAuth Console Configuration (Manual Operator Verification Required)

> **Important:** External Google Cloud Console and Supabase dashboards were **NOT** accessed, modified, or verified during this local `develop`-only pass. The operator MUST manually verify these exact entries:

1. **Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client ID:**
   - **Authorized redirect URIs** (Supabase Auth callback, NOT the Next.js route):
     - DEVELOP Supabase project: `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`
     - Production Supabase project (preserve existing): `https://xbledhifomblirxurtyv.supabase.co/auth/v1/callback`
   - **Authorized JavaScript origins:**
     - `https://develop.controlmanager.cloud` (and `https://develop.getxobelaeskola.cloud` if aliased)
     - `http://localhost:3000`
     - Existing production origins (`https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`)
2. **DEVELOP Supabase Dashboard -> Authentication -> URL Configuration:**
   - **Site URL:** `https://develop.controlmanager.cloud` (matching `NEXT_PUBLIC_APP_URL`)
   - **Redirect URLs allow-list:**
     - `https://develop.controlmanager.cloud/api/auth/callback`
     - `https://develop.controlmanager.cloud/**`
     - `https://develop.getxobelaeskola.cloud/api/auth/callback` (if aliased)
     - `http://localhost:3000/api/auth/callback`
     - `http://127.0.0.1:3000/api/auth/callback`
3. **DEVELOP Supabase Dashboard -> Authentication -> Providers -> Google:** Confirm provider is enabled with isolated OAuth Client ID and Client Secret.

---

## D. Asset Caching (R3)

### D.1 Configured HTTP Caching Policy (`next.config.mjs`)

| Route Pattern | `Cache-Control` / Security Headers | Rationale |
| --- | --- | --- |
| `/_next/static/:path*` | *(Not overridden — Next.js native)* `public, max-age=31536000, immutable` | Build chunks are content-hashed; safe to cache immutably for 1 year. |
| `/images/:path*` | `public, max-age=604800, stale-while-revalidate=86400` | Mutable filenames; bounded 7-day freshness + 24h background revalidation. |
| `/images/_r/:path*` | `public, max-age=604800, stale-while-revalidate=86400` | Replaces erroneous `immutable` because responsive `_r` filenames (e.g. `420-400.webp`) are not content-hashed. |
| `/videos/:path*` | `public, max-age=604800, stale-while-revalidate=86400` | Replaces erroneous `immutable` on unhashed MP4/WebM files (`sea-video-s2.mp4`, etc.). |
| `/sw.js` | `public, max-age=0, must-revalidate` | Ensures browsers always revalidate the Workbox kill-switch service worker rather than pinning stale SW code. |
| `/:path*` | `X-Frame-Options`, `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy` (**NO `Cache-Control`**) | Prevents public/shared caching of authenticated HTML pages or personalized APIs (e.g. `/api/newsletter/status` sets `no-store` + `force-dynamic`). |
| `IS_CAPACITOR=true` | `[]` (empty headers array) | Static Capacitor export (`output: 'export'`) disables Next.js server headers. |

### D.2 Caching Layers, Range Requests & Traefik Compression

1. **Browser Cache:** Governed directly by `Cache-Control`. Content-hashed `/_next/static/*` assets are stored for 1 year (`immutable`, skipping conditional revalidation), whereas mutable `/images/*`, `/images/_r/*`, and `/videos/*` expire after 7 days (`max-age=604800`) with a 24h `stale-while-revalidate=86400` window, and `/sw.js` revalidates on every check (`max-age=0, must-revalidate`).
2. **CDN / Edge Cache:** Shared proxies/CDNs honor the `public` directive on static media (`604800`s TTL + `86400`s SWR) while never caching `/:path*` HTML or `Cache-Control: no-store` API responses. Removing `immutable` from unhashed `/videos/*` and `/images/_r/*` prevents permanent stale-media pinning at the edge when assets are replaced in place.
3. **Next.js ISR / Dynamic Server Rendering:** `next.config.mjs` `headers()` applies static HTTP response headers only and does not alter Next.js Full Route Cache / Data Cache / ISR revalidation semantics, nor does it override per-route `dynamic = 'force-dynamic'` or `Cache-Control: no-store` headers on personalized endpoints.
4. **HTTP Range Requests & Traefik Compression:**
   - Setting `Cache-Control` in `next.config.mjs` `headers()` does not interfere with Next.js static file `Accept-Ranges: bytes` / `206 Partial Content` streaming for `.mp4` and `.webm`.
   - `docker-compose.develop.yml` retains `traefik.http.middlewares.getxo-dev-compress.compress.excludedcontenttypes=video/mp4,video/webm,image/webp,image/avif`, ensuring Traefik does not apply gzip/brotli over pre-compressed binary media or break byte-range seeking on video streams.

---

## E. QA Results Table

All Gate 1 (`GATE_RESULT.md`) and Gate 2 checks (Cold-Start Review: `PASS`; Empirical Challenge: `PASS`) completed after final edits:

| Area | Status | Evidence & Notes |
| --- | --- | --- |
| **Supabase isolation** | **PASS (Local & Static)** | `src/lib/supabase/env-validation.test.ts` (**19/19 passed**); live `APP_ENV=develop npx next build` failed fast (`exit 1`) rejecting `.env.local` ref `xbledhifomblirxurtyv` without leaking secrets; `Dockerfile.develop`, `docker-compose.develop.yml`, `deploy-develop.yml` verified statically. |
| **OAuth isolation** | **PASS (Local) / MANUAL (External Consoles)** | `src/lib/auth/oauth-redirect.test.ts` (**11/11 passed**) + `src/app/api/auth/callback/route.test.ts` (**19/19 passed**); production `http://localhost` downgrade blocked; Google Cloud & DEVELOP Supabase dashboard URLs require manual operator verification (§C.3, §F). |
| **Asset caching** | **PASS** | `src/lib/asset-cache-policy.test.ts` (**6/6 passed**) + `api-headers.test.ts` (**6/6 passed**) + `newsletter/status/route.test.ts` (**4/4 passed**); bounded `604800`+SWR on `/images/*`, `/images/_r/*`, `/videos/*`; `/sw.js` `max-age=0, must-revalidate`; Traefik exclusion preserved. |
| **Regression tests** | **PASS** | `npx vitest run src/lib/supabase/env-validation.test.ts src/lib/auth/oauth-redirect.test.ts src/lib/asset-cache-policy.test.ts src/app/api/auth/callback/route.test.ts src/lib/api-headers.test.ts src/app/api/newsletter/status/route.test.ts` -> **exit `0`**, **6 passed (6) files, 65 passed (65) tests** (`5.00s`). |
| **TypeScript** | **PASS (`src/`) / BLOCKED (`.next` & `tsbuildinfo`)** | `npx tsc --noEmit` (`exit 2`): `TS5033` `EPERM` writing `tsconfig.tsbuildinfo` + 2 stale `.next/types/app/api/health/route.ts` `TS2307` errors (`2026-11-27` `.next`). `npx tsc --noEmit --incremental false` (`exit 2`): only those 2 stale `.next/types` errors. Diagnostic temp `tsconfig` excluding `.next`: **exit `0` (`0` errors across all `src/` files)**. |
| **ESLint** | **PASS (Direct `--no-cache`) / BLOCKED (`next lint`)** | `"" \| npm run lint` (`exit 1`): blocked by `EPERM` opening `.next\cache\eslint\.cache_knwk5b`. Direct `npx eslint --no-cache` across all 15 M1–M4 files: **exit `0` (`0` errors, `2` pre-existing warnings on untouched lines)**. |
| **Clean build** | **BLOCKED (Sandbox ACL & `.env.local`)** | `icacls .next` grants `CodexSandboxUsers:(I)(OI)(CI)(RX)` only (write/delete blocked; `.next` from `2026-11-27` untouched). `APP_ENV=develop npx next build` exited `1` via R1 guard on `.env.local` prod keys. Full clean build requires operator execution outside sandbox (§F.3–F.4). |
| **Existing tests** | **PASS (0 Regressions)** | `npm test -- --reporter=dot` (`exit 1` due to pre-existing failures): **87 passed \| 6 failed (93) files, 500 passed \| 20 failed (520) tests** vs `BASELINE.md` (`84 passed \| 6 failed (90)`, `464 passed \| 20 failed (484)`): **+3 passing files, +36 passing tests, 0 new failures**. Pre-existing failures: `api.test.ts` (7/13), `validators.test.ts` (5/12), `euskalmet.test.ts` (1/4), `homepage-perf-regressions.test.ts` (2/4), `Navbar.test.tsx` (2/3), `water-check.test.ts` (3/6). |
| **Production files unchanged** | **PASS** | `git diff -- ../../Dockerfile ../../docker-compose.yml ../../.github/workflows/deploy-getxobelaeskola.yml docker-compose.yml docker-compose.staging.yml` -> **exit `0`**, empty diff; untracked `docker-compose.yml` & `docker-compose.staging.yml` untouched. |
| **Git state preserved** | **PASS** | Verified via `git status -s` against `INITIAL_GIT_STATE.md`: all pre-existing modified/untracked files (`GuardaMaterial`, `messages/es.json`, `PHASE_10_*.md`, `public/sw.js`, 22 `layout.tsx`, `newsletter/status`, `homepage-perf-regressions.test.ts`) preserved; only M1–M4 scoped files + this report added/modified. |

**Independent Gate 2 Verification:**
- **Gate 2 Cold-Start Code Review:** `PASS` (verified R1–R4 adherence, secret hygiene, client `process.env.NEXT_PUBLIC_*` static property access rules, and `src/lib/` isolation).
- **Gate 2 Empirical Challenge:** `PASS` (verified runtime failure paths, `Buffer`-undefined `atob` decoding, `http://localhost` downgrade rejection in `NODE_ENV=production`, and `next.config.mjs` cache rules).

---

## F. Remaining Manual Operations

1. **Verify External Google Cloud & DEVELOP Supabase OAuth Settings (Manual):**
   - Confirm Google Cloud Console OAuth 2.0 Client lists `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback` and `https://develop.controlmanager.cloud` (plus `http://localhost:3000`).
   - Confirm DEVELOP Supabase Dashboard `Site URL` = `https://develop.controlmanager.cloud` and `Redirect URLs` includes `https://develop.controlmanager.cloud/api/auth/callback` and `https://develop.controlmanager.cloud/**`.
2. **Verify Isolated `../.env.develop` on VPS Before Deploy:**
   - Ensure `../.env.develop` on the VPS is a non-symlink isolated file containing non-production `NEXT_PUBLIC_SUPABASE_URL`, matching `NEXT_PUBLIC_SUPABASE_ANON_KEY`, matching `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`, `APP_ENV=develop`, and `NEXT_PUBLIC_APP_ENV=develop` (and never references `xbledhifomblirxurtyv`).
3. **Run Local Clean Next.js Build Outside Sandbox ACLs (Optional Local Verification):**
   ```powershell
   Remove-Item -Recurse -Force .next
   $env:APP_ENV='develop'
   $env:NEXT_PUBLIC_APP_ENV='develop'
   $env:NEXT_PUBLIC_APP_URL='https://develop.controlmanager.cloud'
   $env:NEXT_PUBLIC_SUPABASE_URL='https://<DEV_REF>.supabase.co'
   $env:NEXT_PUBLIC_SUPABASE_ANON_KEY='<DEV_ANON_KEY>'
   npm run build
   npx tsc --noEmit
   npm run lint
   ```
4. **Run Clean `develop` Docker Build & Smoke Validation on VPS / CI:**
   ```bash
   docker compose -p getxo-develop -f docker-compose.develop.yml build --no-cache web-develop
   docker compose -p getxo-develop -f docker-compose.develop.yml up -d web-develop
   ```
   After startup, verify `https://develop.controlmanager.cloud/api/auth/callback` redirects stay on `https://develop.controlmanager.cloud`, verify `Cache-Control` headers on `/videos/*`, `/images/_r/*`, `/sw.js`, and `/:path*`, and verify `206 Partial Content` Range requests on `/videos/*.mp4`.

---

## G. Final Decision Gate

### **Decision: CONDITIONAL PASS**

**Justification:**
- **Why PASS Criteria Are Met for Code & Local Verification:** All R1 (Supabase isolation), R2 (Google OAuth isolation), and R3 (asset caching) requirements are implemented with clean separation, zero modifications to protected production files, full preservation of pre-existing `develop` work, **65/65** passing focused regression tests, **+36** new passing tests with **0** regressions across the **520**-test full suite, **0** TypeScript errors across `src/`, **0** ESLint errors across all 15 touched/created files, and passing Gate 1 + Gate 2 Cold-Start Review + Gate 2 Empirical Challenge.
- **Why Decision Is CONDITIONAL (Not Unconditional PASS):**
  1. **Local Clean `next build` & `next lint` Blocked in Sandbox:** Windows `RX`-only ACLs on `.next` and `tsconfig.tsbuildinfo` (`EPERM`), plus `.env.local` holding production Supabase keys (which R1 correctly rejects under `APP_ENV=develop`), prevented running a fresh `.next` production/develop build and `next lint` cache write locally inside the sandbox.
  2. **External Dashboards & VPS Runtime Untouched:** Per `DEVELOP ONLY` scope, Google Cloud Console, DEVELOP Supabase Dashboard, VPS `../.env.develop`, and VPS `docker compose ... --build` were not accessed or executed and remain manual operator preconditions prior to promoting/using `develop`.

# Final DEVELOP Readiness & OAuth Isolation Audit (`develop`)

- **Target Repo:** `C:\Users\User\Desktop\agenc-ia`
- **App:** `apps/getxobelaeskola-web`
- **Branch:** `develop`
- **Baseline Commit:** `67cd871eef129b3e63f4c139e5d22f76bb5f74f6`
- **Audit Date:** `2026-12-15` / `2026-12-16`
- **Mode:** `DEVELOP ONLY (No Deployment Authorized)`
- **Final Decision:** **CONDITIONAL PASS**

---

## A. Executive Summary

### Final Decision: **CONDITIONAL PASS**

This audit evaluated the `develop` environment of `apps/getxobelaeskola-web` following `FINAL_SECURITY_PERFORMANCE_CLOSURE.md` to prove a strict **fail-closed** guarantee: whenever the application identifies itself as `DEVELOP`, missing, empty, invalid, or production-pointing configuration must fail explicitly and must **never** silently fall back to production URLs (`https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`, `https://www.getxobelaeskola.cloud`) or production Supabase (`xbledhifomblirxurtyv`).

### Main Findings (Baseline `67cd871e` Gaps Remediated & Verified)

1. **`src/lib/security/origin-resolver.ts` Silent Production Fallback in `NODE_ENV=production` + `APP_ENV=develop`:**
   Because DEVELOP Docker containers execute Next.js with `NODE_ENV=production` and `APP_ENV=develop`, `getPublicOrigin(request)` previously returned `normalizeAllowedOrigin(...) || CANONICAL_PROD_ORIGIN`. Any missing, empty, whitespace, `http://`, `http://localhost`, or invalid `NEXT_PUBLIC_APP_URL` silently fell back to `'https://getxobelaeskola.com'`, and an accidentally supplied production `NEXT_PUBLIC_APP_URL` was accepted as valid.
2. **`src/lib/auth/oauth-redirect.ts` Unvalidated Browser / Capacitor / SSR Paths & `buildAuthCallbackUrl` Bypass:**
   `resolveClientAppUrl` did not enforce `NEXT_PUBLIC_APP_URL` validation before the browser/localhost branches when `isDevelop` was true, ignored `APP_ENV` during SSR (`typeof window === 'undefined'`), accepted production origins (`getxobelaeskola.com`, `www.getxobelaeskola.com`, `getxobelaeskola.cloud`) in DEVELOP browser/Capacitor/SSR paths, and allowed `buildAuthCallbackUrl({ appUrl })` to bypass origin normalization via raw string trimming on unparseable inputs.
3. **Weak `SUPABASE_SERVICE_ROLE_KEY` Validation in `src/lib/supabase/env-validation.mjs` & `src/lib/supabase/admin.ts`:**
   Non-empty `SUPABASE_SERVICE_ROLE_KEY` values that were placeholders (`'my-placeholder-key'`), non-JWT strings (`'not-a-jwt'`), or JWTs missing a `ref` claim previously passed validation because `srPayload` was only checked when both decoding and `srRef` extraction succeeded.
4. **Missing Edge-Safe DEVELOP Guard in `src/middleware.ts`:**
   `middleware.ts` called `createServerClient(...)` without running `assertValidDevelopSupabaseEnv` when `isDevelopTarget` was active.
5. **Missing Fail-Closed `NEXT_PUBLIC_APP_URL` Enforcement in Build & Deploy Infrastructure:**
   `next.config.mjs` did not validate `NEXT_PUBLIC_APP_URL` or propagate `NEXT_PUBLIC_APP_ENV: 'develop'` during `phase-production-build`; `Dockerfile.develop` did not require non-empty `NEXT_PUBLIC_APP_URL` or execute `assertValidDevelopAppUrl`; `docker-compose.develop.yml` had a silent default (`${NEXT_PUBLIC_APP_URL:-https://develop.controlmanager.cloud}`); and `.github/workflows/deploy-develop.yml` did not extract or validate `NEXT_PUBLIC_APP_URL` (`DEV_APP_URL`) or `SUPABASE_SERVICE_ROLE_KEY` (`DEV_SERVICE_ROLE_KEY`) from `../.env.develop`.

All identified gaps were remediated across Milestones 1–3 and independently verified via **Gate 1** (`GATE_RESULT.md`) and **Gate 2** (**Cold-Start Code Reviewer:** `PASS`; **Empirical Challenger:** `PASS` with `72/72` runtime probes passing), achieving:
- **`105/105`** passing tests across the `6` focused regression suites (`+40` new tests, `0` failures).
- **`540/560`** passing tests in the full test suite (`87 passed | 6 failed (93)` files, matching the exact pre-existing `6`-file / `20`-test failure baseline with **`0` regressions**).
- **`0`** TypeScript errors in `src/` (`5528` files checked) and **`0`** ESLint errors across all `16` M1/M2/M3 files (`npx eslint --no-cache`).
- **`0`** modifications to protected production files (`Dockerfile`, `docker-compose.yml`, `.github/workflows/deploy-getxobelaeskola.yml`, app `docker-compose.yml`, `docker-compose.staging.yml`).

### Remaining Risks

1. **Windows Sandbox Read-Only `(RX)` ACLs on `.next` and `tsconfig.tsbuildinfo`:**
   Inside the execution sandbox, `CodexSandboxUsers` holds read/execute `(RX)`-only permissions on `.next` and `tsconfig.tsbuildinfo` (and `.env.local` holds production Supabase credentials). Consequently, `npm run lint` (`EPERM` writing `.next\cache\eslint\.cache_knwk5b`), stale `.next/types` references in `npx tsc --noEmit --incremental false`, and a clean `.next` `next build` could not complete inside the sandbox and require operator execution in a writable environment / Docker build.
2. **External Console & VPS Environment Verification Required Before Deployment:**
   Per `DEVELOP ONLY (No Deployment Authorized)` scope, Google Cloud Console OAuth 2.0 Client settings, DEVELOP Supabase Dashboard URL configuration, and VPS `../.env.develop` contents were not accessed or modified and remain mandatory manual operator checks prior to deployment.

---

## B. OAuth Isolation

### B.1 Every Production Fallback & Bypass Identified and Remediation Status

| File | Baseline Fallback / Bypass Identified | Corrected? | Remediation Implemented |
| --- | --- | --- | --- |
| `src/lib/security/origin-resolver.ts` | In `NODE_ENV === 'production'`, `getPublicOrigin()` fell back to `CANONICAL_PROD_ORIGIN` (`https://getxobelaeskola.com`) whenever `NEXT_PUBLIC_APP_URL` was missing, empty, invalid, or `http://`; also accepted production URLs when `APP_ENV=develop`; non-prod path fell back to `CANONICAL_PROD_ORIGIN`. | **Yes (Fixed)** | Checks `isDevelopTarget(process.env)` first. When `developTarget === true`, delegates to `assertValidDevelopAppUrl(process.env, { requireHttps: process.env.NODE_ENV === 'production' })`, throwing `[DEVELOP OAUTH ISOLATION]` on missing/empty/invalid/non-HTTPS-in-prod/production URLs (including trailing-dot FQDNs) and ignoring `Host`, `Origin`, `X-Forwarded-Host`, and `X-Forwarded-Proto`. Non-develop production (`CANONICAL_PROD_ORIGIN`) and local (`localhost:3000`/`127.0.0.1:3000`) behaviors are preserved. |
| `src/lib/auth/oauth-redirect.ts` | `isDevelop` ignored server `APP_ENV`; browser branch returned `window.location.origin` even when `NEXT_PUBLIC_APP_URL` was missing/invalid or browser origin was production (`getxobelaeskola.com`) or `http://localhost` in `NODE_ENV=production`; Capacitor/SSR accepted production/plain `http://` URLs; `buildAuthCallbackUrl` fell back to raw `options.appUrl.trim()` when `normalizeHttpOrigin` returned `null`. | **Yes (Fixed)** | Reads `NEXT_PUBLIC_*` statically (plus `typeof window === 'undefined' ? process.env.APP_ENV : undefined`). In `isDevelop` mode, validates `configuredAppUrl` via `validateDevelopAppUrl` **before** localhost short-circuiting, throwing explicit `[DEVELOP OAUTH ISOLATION]` errors (preserving Capacitor/non-Capacitor error messages). Rejects production browser origins (`isProductionAppOrigin`), rejects `http://localhost` when `NODE_ENV === 'production'`, and rejects invalid or production `options.appUrl` in `buildAuthCallbackUrl`. |
| `src/app/api/auth/callback/route.ts` | Called `getPublicOrigin(request)` unguarded; previously received silent `CANONICAL_PROD_ORIGIN` fallback on misconfigured DEVELOP. | **Yes (Fixed)** | Wraps `getPublicOrigin(request)` in `try/catch`; on failure, logs without secrets and returns `500` JSON (`{ error: 'Invalid OAuth origin configuration for DEVELOP environment.' }`) with `Cache-Control: no-store`, no `Location` header, and without calling `exchangeCodeForSession`. |
| `src/app/api/auth/logout/route.ts` | Called `getPublicOrigin(request)` unguarded for cookie `secure` flag. | **Yes (Fixed)** | Wraps `getPublicOrigin(request)` in `try/catch`; on failure, returns `500` JSON with `Cache-Control: no-store` before calling `supabase.auth.signOut()`, preserving `200` + `gbe_has_session` clear on valid DEVELOP/PROD/LOCAL. |
| `src/components/auth/GoogleAuthButton.tsx` | Relied on `resolveClientAppUrl` / `buildAuthCallbackUrl` (which previously allowed browser fallback without `NEXT_PUBLIC_APP_URL` validation). | **Yes (Fixed)** | Already wrapped `resolveClientAppUrl()` / `buildAuthCallbackUrl()` in `try/catch` (logs error, resets `loading = false`, aborts before `signInWithOAuth`); now receives fail-closed throws from `oauth-redirect.ts` and remains free of `getxobelaeskola.cloud` and `.includes('localhost')`. |
| `src/components/auth/RegisterForm.tsx` | Called `buildAuthCallbackUrl({ nextPath })` outside `try/catch` in `onSubmit`. | **Yes (Fixed)** | Wraps `buildAuthCallbackUrl({ nextPath })` in `try/catch`; on throw, sets UI `error`, sets `isEmailNotConfirmed(false)`, resets `loading = false`, and returns before calling `supabase.auth.signUp`. |
| `src/app/[locale]/auth/forgot-password/ForgotPasswordClient.tsx` | Called `buildAuthCallbackUrl({ nextPath })` outside `try/catch` in `onSubmit`. | **Yes (Fixed)** | Wraps `buildAuthCallbackUrl({ nextPath })` in `try/catch`; on throw, sets UI `error`, resets `loading = false`, and returns before calling `supabase.auth.resetPasswordForEmail`. |
| `next.config.mjs` | `createNextConfig` did not validate `NEXT_PUBLIC_APP_URL` or inject `NEXT_PUBLIC_APP_ENV: 'develop'` during `phase-production-build`. | **Yes (Fixed)** | When `isDevelopTarget(env) && isBuildPhase`, calls `assertValidDevelopAppUrl(env, { requireHttps: true })` and sets `NEXT_PUBLIC_APP_ENV: 'develop'` and `NEXT_PUBLIC_APP_URL: validApp.origin` in `config.env`. |
| `Dockerfile.develop` | Validated Supabase vars only; did not require `NEXT_PUBLIC_APP_URL` non-emptiness or call `assertValidDevelopAppUrl`. | **Yes (Fixed)** | Enforces `test -n "${NEXT_PUBLIC_APP_URL:-}"` and runs `assertValidDevelopAppUrl(process.env, { requireHttps: true })` alongside `assertValidDevelopSupabaseEnv(process.env)` after deleting container `.env*` files and before `npm run build`. |
| `docker-compose.develop.yml` | Used silent default `${NEXT_PUBLIC_APP_URL:-https://develop.controlmanager.cloud}` in `build.args` and `environment`. | **Yes (Fixed)** | Enforces required non-empty variable `${NEXT_PUBLIC_APP_URL:?NEXT_PUBLIC_APP_URL must be set and non-empty in .env.develop}` in both `build.args` and `environment`. |
| `.github/workflows/deploy-develop.yml` | Extracted and validated only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from `../.env.develop`. | **Yes (Fixed)** | Safely extracts `DEV_APP_URL` (`NEXT_PUBLIC_APP_URL`) and `DEV_SERVICE_ROLE_KEY` (`SUPABASE_SERVICE_ROLE_KEY`) via `awk` (`extract_env_val`, no `source`), rejects empty values and production hosts (`getxobelaeskola.com`, bare/www `getxobelaeskola.cloud`), passes `-e NEXT_PUBLIC_APP_URL -e SUPABASE_SERVICE_ROLE_KEY` to `node:22-alpine`, runs `assertValidDevelopAppUrl(process.env, { requireHttps: true })`, and `unset`s all temp vars before `docker compose ... up -d --build`. |

### B.2 End-to-End 7-Step Google OAuth Flow Trace (DEVELOP vs. PRODUCTION)

1. **User initiates Google authentication (`GoogleAuthButton.tsx`):** User clicks Google Sign-In; component sets `sb-redirect-to` cookie (`returnTo || /${locale}/student/dashboard`) with `buildRedirectCookieOptions(hostname, protocol)`.
2. **Client determines application origin (`oauth-redirect.ts`):** `resolveClientAppUrl()` + `buildAuthCallbackUrl()` validate `NEXT_PUBLIC_APP_URL` (`https://develop.controlmanager.cloud`) via `validateDevelopAppUrl` in DEVELOP mode and reject any production/non-HTTPS/spoofed origin, producing `redirectTo = https://develop.controlmanager.cloud/api/auth/callback`. (In PRODUCTION: preserves `https://getxobelaeskola.com/api/auth/callback`, `https://www.getxobelaeskola.com/api/auth/callback`, or `https://getxobelaeskola.cloud/api/auth/callback`.)
3. **Supabase initiates OAuth (`src/lib/supabase/client.ts`):** Uses isolated DEVELOP Supabase client (`NEXT_PUBLIC_APP_ENV='develop'` propagated by `next.config.mjs` / `Dockerfile.develop`) and invokes `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })`.
4. **Google redirects to Supabase callback:** Google redirects to the isolated DEVELOP Supabase callback `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback` *(External manual operator check required — Section E.1)*.
5. **Supabase returns authorization code:** DEVELOP Supabase validates `redirectTo` against Dashboard allow-list and redirects to `https://develop.controlmanager.cloud/api/auth/callback?code=...` *(External manual operator check required — Section E.2)*.
6. **Next.js `/api/auth/callback` (`src/app/api/auth/callback/route.ts` -> `origin-resolver.ts`):** Calls `getPublicOrigin(request)` (which in DEVELOP enforces `assertValidDevelopAppUrl` -> `https://develop.controlmanager.cloud`, ignoring spoofed headers; on invalid config returns `500` + `no-store` without exchanging the code), sanitizes `next` via `sanitizeReturnTo`, and exchanges `code` with DEVELOP Supabase via `exchangeCodeForSession(code)`.
7. **Application redirects user to correct environment:**
   - **DEVELOP:** Redirects (`307`) to `https://develop.controlmanager.cloud${safeNext}` (e.g., `https://develop.controlmanager.cloud/es/student/dashboard`) or `https://develop.controlmanager.cloud/${errorLocale}/auth/login?error=auth_callback_error` on exchange failure.
   - **PRODUCTION Compatibility:** When `APP_ENV` / `NEXT_PUBLIC_APP_ENV` / `NEXT_PUBLIC_APP_URL` is non-develop and `NODE_ENV=production`, `getPublicOrigin` preserves `CANONICAL_PROD_ORIGIN` (`https://getxobelaeskola.com`) or valid configured `https:` production origin.

### B.3 Negative & Positive OAuth Test Results

- **Test Suite Counts (`GATE_RESULT.md`):**
  - `src/lib/auth/oauth-redirect.test.ts`: **`19/19` passed** (`1091ms`)
  - `src/app/api/auth/callback/route.test.ts`: **`45/45` passed** (`97ms`)
  - **Gate 2 Empirical Challenger (`oauth-redirect` + `origin-resolver` + `callback` + `logout`):** **`35/35` probes passed** (`19/19` origin/URL probes + `10/10` browser/Capacitor/SSR/component probes + `6/6` API route probes).
- **Verified Negative Scenarios (All Failing Closed, Zero Production Redirects):**
  - `NEXT_PUBLIC_APP_URL` **missing (`undefined`)**, **empty (`""`)**, and **whitespace (`"   "`)** in `NODE_ENV=production` + `APP_ENV=develop`: `getPublicOrigin` throws `[DEVELOP OAUTH ISOLATION]`; `resolveClientAppUrl` throws in browser, Capacitor (`NEXT_PUBLIC_APP_URL is required in DEVELOP Capacitor environment`), and SSR (`NEXT_PUBLIC_APP_URL is required in DEVELOP environment`); `GET /api/auth/callback` returns **`500`** with `Location: null` and `Cache-Control: no-store` (never calls `exchangeCodeForSession`); `POST /api/auth/logout` returns **`500`** with `Cache-Control: no-store` (never calls `signOut`).
  - **Invalid URLs** (`"not-a-url"`, `"http://develop.controlmanager.cloud"`, `"http://localhost:3000"` in `NODE_ENV=production`, `"javascript:alert(1)"`, `"https://user:pass@develop.controlmanager.cloud"`): rejected across `validateDevelopAppUrl`, `getPublicOrigin`, `GET /api/auth/callback` (`500` + `no-store`), `POST /api/auth/logout` (`500` + `no-store`), `resolveClientAppUrl`, and `buildAuthCallbackUrl`.
  - **Production URLs supplied to DEVELOP** (`https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`, `https://www.getxobelaeskola.cloud`) and **trailing-dot FQDNs** (`https://getxobelaeskola.com.`, `https://www.getxobelaeskola.com.`, `sub.getxobelaeskola.com.`): rejected by `isProductionAppHost` / `isProductionAppOrigin`, `getPublicOrigin`, `GET /api/auth/callback`, `POST /api/auth/logout`, `resolveClientAppUrl` (browser `window.location.origin`, Capacitor, SSR), and `buildAuthCallbackUrl`.
  - **Spoofed Hostnames & Headers:** `isLocalhostHostname('localhost.attacker.com') === false` and `isLocalhostHostname('evil-localhost.com') === false`; spoofed `Host: getxobelaeskola.com` / `evil.com`, `Origin: https://getxobelaeskola.com`, `X-Forwarded-Host: attacker.com`, and `X-Forwarded-Proto: http` headers are ignored in `getPublicOrigin` (returning `https://develop.controlmanager.cloud` when valid, or throwing `500` when misconfigured).
  - **Auth UI Fail-Closed (`RegisterForm.tsx` & `ForgotPasswordClient.tsx`):** Verified via React Testing Library renders that when DEVELOP config is empty or points to `https://getxobelaeskola.com`, submitting the form surfaces `[DEVELOP OAUTH ISOLATION]`, clears `loading` (submit button re-enabled), and does **not** call `supabase.auth.signUp` or `supabase.auth.resetPasswordForEmail`.
- **Verified Positive Scenarios:**
  - **DEVELOP valid (`NODE_ENV=production`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`):** `resolveClientAppUrl` / `buildAuthCallbackUrl` -> `https://develop.controlmanager.cloud/api/auth/callback`; `RegisterForm` & `ForgotPasswordClient` pass `https://develop.controlmanager.cloud/api/auth/callback?next=...`; `GET /api/auth/callback` redirects (`307`) to `https://develop.controlmanager.cloud/es/student/dashboard` (and `/es/auth/login?error=auth_callback_error` on exchange failure) with `Secure` cookie flags; `POST /api/auth/logout` returns `200` with `Secure`.
  - **PRODUCTION valid (`NODE_ENV=production`, non-develop):** `https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`, and `CANONICAL_PROD_ORIGIN` (`https://getxobelaeskola.com`) preserved across `resolveClientAppUrl`, `getPublicOrigin`, `GET /api/auth/callback`, and `POST /api/auth/logout`.
  - **LOCAL valid (`NODE_ENV=development`, non-develop):** `http://localhost:3000` and `http://127.0.0.1:3000` preserved across `resolveClientAppUrl`, `getPublicOrigin`, and `POST /api/auth/logout` (non-`Secure` cookie on `http:`).

---

## C. Supabase Isolation

### C.1 Validation Results

- **`src/lib/supabase/env-validation.test.ts`:** **`25/25` passed** (`270ms`).
- **Gate 2 Empirical Challenger Probes:** **`37/37` Supabase & Build Config probes passed** (`21/21` `env-validation.mjs` Supabase/URL probes, `8/8` `admin.ts` runtime vs. build probes, and `8/8` `createNextConfig` build probes).
- **Live `APP_ENV=develop npx next build` Rejection Proof (`GATE_RESULT.md` §5B):**
  Running `$env:NEXT_TELEMETRY_DISABLED='1'; $env:APP_ENV='develop'; npx next build` against the local `.env.local` (which contains production Supabase references) aborted immediately at `createNextConfig -> resolveNextPublicSupabaseEnv -> assertValidDevelopSupabaseEnv` with **Exit Code `1`** and a secret-free message:
  `Error: [DEVELOP SUPABASE ISOLATION] Forbidden production Supabase project reference 'xbledhifomblirxurtyv' detected in NEXT_PUBLIC_SUPABASE_URL for DEVELOP build. Forbidden production Supabase project reference 'xbledhifomblirxurtyv' detected in NEXT_PUBLIC_SUPABASE_ANON_KEY for DEVELOP build. Forbidden production Supabase project reference 'xbledhifomblirxurtyv' detected in SUPABASE_SERVICE_ROLE_KEY for DEVELOP build.`
- **Missing `NEXT_PUBLIC_APP_URL` Build Rejection Proof (`GATE_RESULT.md` §5C):**
  Invoking `createNextConfig` with `phase: PHASE_PRODUCTION_BUILD`, `APP_ENV: 'develop'`, valid synthetic DEVELOP Supabase keys, and missing `NEXT_PUBLIC_APP_URL` failed closed with `FAIL_CLOSED_ERROR:[DEVELOP OAUTH ISOLATION] NEXT_PUBLIC_APP_URL is missing or empty.`
- **Negative Scenarios Verified:**
  - Missing URL (`undefined`), missing anon key, empty credentials (`""`), placeholder URL/anon/service-role (`'placeholder'`, `'my-placeholder-key'`), production project reference `xbledhifomblirxurtyv` in URL/anon JWT/service-role JWT, mismatched URL and JWT `ref` claims (both anon and service-role), non-JWT or missing-`ref` service-role key, missing `SUPABASE_SERVICE_ROLE_KEY` at DEVELOP runtime (including delegation from `certificates/verify/[hash]/route.ts`), `middleware.ts` rejection of `xbledhifomblirxurtyv` in DEVELOP without calling `createServerClient`, and `notion/sync/route.ts` returning `500` on missing/prod ref in DEVELOP.
  - Confirmed error messages never echo raw JWTs, signatures, or synthetic secret markers.

### C.2 Environment Separation Architecture

| Component / File | Isolation Mechanism |
| --- | --- |
| `src/lib/supabase/env-validation.mjs` & `.d.ts` | Single source of truth for `FORBIDDEN_PROD_SUPABASE_REF` (`xbledhifomblirxurtyv`), `FORBIDDEN_PROD_APP_HOSTS`, `isDevelopTarget`, `extractSupabaseProjectRef`, `decodeSupabaseJwtPayload` (Node `Buffer` + browser `atob`/`TextDecoder` fallback), `validateDevelopSupabaseEnv` / `assertValidDevelopSupabaseEnv` (including strict service-role JWT `ref` check), `validateDevelopAppUrl` / `assertValidDevelopAppUrl`, and `resolveNextPublicSupabaseEnv`. |
| `src/lib/supabase/admin.ts` | When `isDevelopTarget(process.env) && !isTestEnv`, enforces non-placeholder, non-prod, valid DEVELOP `NEXT_PUBLIC_SUPABASE_URL` at both build and runtime, and enforces non-missing, non-placeholder, valid-JWT, matching-`ref`, non-prod `SUPABASE_SERVICE_ROLE_KEY` at DEVELOP runtime (`NEXT_PHASE !== 'phase-production-build'`). |
| `src/lib/supabase/client.ts` | Reads `NEXT_PUBLIC_APP_ENV`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY` via literal static `process.env.*` accesses for Webpack DefinePlugin compatibility, plus `typeof window === 'undefined' ? process.env.APP_ENV : undefined`, enforcing `assertValidDevelopSupabaseEnv` in DEVELOP non-test mode. |
| `src/lib/supabase/server.ts` | Enforces `assertValidDevelopSupabaseEnv(process.env)` when `isDevelopTarget(process.env) && !isTestEnv`. |
| `src/middleware.ts` | Constructs `runtimeEnv` via literal static `process.env.*` reads (Edge Runtime safe) and enforces `assertValidDevelopSupabaseEnv(runtimeEnv)` when `isDevelopTarget(runtimeEnv) && !isTestEnv` before calling `createServerClient(...)`. |
| `next.config.mjs` | During `PHASE_PRODUCTION_BUILD`, `createNextConfig` calls `resolveNextPublicSupabaseEnv` (zero hardcoded prod fallbacks) and, when `isDevelopTarget(env)`, enforces `assertValidDevelopAppUrl(env, { requireHttps: true })` and sets `NEXT_PUBLIC_APP_ENV: 'develop'` and `NEXT_PUBLIC_APP_URL: validApp.origin` in `config.env`. |
| `../../Dockerfile.develop` | Deletes any copied `.env*` files inside the `builder` `RUN`, requires non-empty `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL`, sets `ENV NEXT_PUBLIC_APP_ENV=${APP_ENV}`, and runs both `assertValidDevelopSupabaseEnv` and `assertValidDevelopAppUrl(..., { requireHttps: true })` before `npm run build`. |
| `../../docker-compose.develop.yml` | Enforces `${VAR:?...}` required non-empty syntax on `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` (build args and runtime `environment`), with `APP_ENV=develop` and `NEXT_PUBLIC_APP_ENV=develop`. |
| `../../.github/workflows/deploy-develop.yml` | Requires isolated non-symlink `../.env.develop`, extracts `DEV_SUPABASE_URL`, `DEV_SUPABASE_ANON_KEY`, `DEV_APP_URL`, and `DEV_SERVICE_ROLE_KEY` via `awk` without `source`-ing or printing secrets, rejects `xbledhifomblirxurtyv` and production app domains, passes `-e NEXT_PUBLIC_APP_URL -e SUPABASE_SERVICE_ROLE_KEY` to the `node:22-alpine` fallback validator, executes `assertValidDevelopSupabaseEnv` + `assertValidDevelopAppUrl`, and `unset`s all extracted variables prior to `docker compose ... up -d --build`. |

### C.3 Production Compatibility & Remaining Concerns

- **Production Compatibility Preserved:** Verified in `env-validation.test.ts` and Gate 2 probes that when `APP_ENV=production` (non-develop), `createNextConfig`, `middleware.ts`, `client.ts`, `server.ts`, and `admin.ts` accept `https://xbledhifomblirxurtyv.supabase.co` and production JWTs without interference, and all protected production files (`../../Dockerfile`, `../../docker-compose.yml`, `../../.github/workflows/deploy-getxobelaeskola.yml`) remain completely untouched.
- **Secret Hygiene:** No `.env*` files were inspected or modified, and no real keys, JWTs, or passwords are printed anywhere in code errors, logs, or this report.
- **Remaining Concern:** Real VPS `../.env.develop` values exist outside the local repo and must be verified by the operator on the VPS before running a deployment (Section E.3).

---

## D. Build & QA Results

| Validation | Result | Status |
| --- | --- | --- |
| OAuth isolation | `src/lib/auth/oauth-redirect.test.ts` (**19/19** passed) + `src/app/api/auth/callback/route.test.ts` (**45/45** passed); Gate 2 Empirical Challenger **35/35** OAuth/origin/route/component probes passed; external Google Cloud & Supabase consoles require manual verification (§E.1–E.2). | **PASS** *(Local/Code)* / **MANUAL** *(External Consoles)* |
| Missing URL handling | Missing (`undefined`), empty (`""`), and whitespace (`"   "`) `NEXT_PUBLIC_APP_URL` fail closed with `[DEVELOP OAUTH ISOLATION]` across `validateDevelopAppUrl`, `origin-resolver.ts`, `oauth-redirect.ts` (browser/Capacitor/SSR), `GET /api/auth/callback` (`500`, `Location: null`, `Cache-Control: no-store`), `POST /api/auth/logout` (`500`, `Cache-Control: no-store`), `RegisterForm`, `ForgotPasswordClient`, `createNextConfig` (`FAIL_CLOSED_ERROR`), `Dockerfile.develop`, `docker-compose.develop.yml` (`:?`), and `deploy-develop.yml`. | **PASS** |
| Production fallback rejection | Production URLs (`getxobelaeskola.com`, `www.getxobelaeskola.com`, `getxobelaeskola.cloud`, `www.getxobelaeskola.cloud`), trailing-dot FQDNs (`getxobelaeskola.com.`), `http://` downgrades, `http://localhost:3000` in `NODE_ENV=production`, `localhost.attacker.com`, and spoofed `Host`/`Origin`/`X-Forwarded-*` headers all rejected in DEVELOP; `0` fallback paths to `CANONICAL_PROD_ORIGIN` remain in DEVELOP. | **PASS** |
| Supabase isolation | `src/lib/supabase/env-validation.test.ts` (**25/25** passed); Gate 2 Empirical Challenger **37/37** Supabase/admin/next.config probes passed; live `APP_ENV=develop npx next build` exited **`1`** rejecting `.env.local` ref `xbledhifomblirxurtyv` without leaking secrets; `middleware.ts`, `admin.ts`, `client.ts`, `server.ts`, `Dockerfile.develop`, `docker-compose.develop.yml`, and `deploy-develop.yml` verified. | **PASS** |
| Authentication tests | `src/app/api/auth/callback/route.test.ts` (**45/45** passed, `97ms`) + `src/lib/auth/oauth-redirect.test.ts` (**19/19** passed, `1091ms`); covers `GET /api/auth/callback`, `POST /api/auth/logout`, open-redirect protection, `RegisterForm`, `ForgotPasswordClient`, and static component checks. | **PASS** |
| Regression tests | `npx vitest run src/lib/supabase/env-validation.test.ts src/lib/auth/oauth-redirect.test.ts src/lib/asset-cache-policy.test.ts src/app/api/auth/callback/route.test.ts src/lib/api-headers.test.ts src/app/api/newsletter/status/route.test.ts` -> **exit `0`**, **6 passed (6) files, 105 passed (105) tests** (`7.06s`), `+40` tests vs baseline `65/65`. | **PASS** |
| Full test suite | `npm test -- --reporter=dot` -> **exit `1`** (pre-existing baseline failures only): **87 passed \| 6 failed (93) files, 540 passed \| 20 failed (560) tests** (`35.06s`) vs `FINAL_SECURITY_PERFORMANCE_CLOSURE.md` baseline (`87 passed \| 6 failed (93)`, `500 passed \| 20 failed (520)`): **`+40` passing tests, `+0` new failures, `0` regressions**. Pre-existing failures unchanged: `api.test.ts` (6), `euskalmet.test.ts` (1), `homepage-perf-regressions.test.ts` (2), `Navbar.test.tsx` (2), `water-check.test.ts` (3), `validators.test.ts` (6). | **PASS (0 Regressions)** |
| TypeScript | `npx tsc --noEmit --incremental false` -> **exit `2`** with **only 2 stale `.next/types/app/api/health/route.ts` `TS2307` errors** (`0` errors in `src/`). Temp `tsconfig.json` excluding `.next` (`npx tsc --noEmit --incremental false -p ...`) -> **exit `0`**, **`5528` files checked, `0` errors**. | **PASS (`src/`) / BLOCKED (`.next/types`)** |
| ESLint | `"" \| npm run lint` -> **exit `1`** (`EPERM: operation not permitted, open '...\.next\cache\eslint\.cache_knwk5b'` due to `(RX)` ACL). Direct `npx eslint --no-cache` across all 16 M1/M2/M3 touched/created files -> **exit `0`** (**`0` errors**, `2` pre-existing warnings in `next.config.mjs:12` and `src/middleware.ts:92`). | **PASS (`--no-cache`) / BLOCKED (`npm run lint`)** |
| Clean build | `icacls .next` & `icacls tsconfig.tsbuildinfo` confirm `CodexSandboxUsers` has `(RX)` read-only ACLs (untouched). Live `APP_ENV=develop npx next build` exited `1` via R1 guard on `.env.local` prod keys; synthetic valid DEVELOP `next build` passed `createNextConfig` (`▲ Next.js 14.2.35`) and then stalled >3m18s in the `(RX)` `.next` sandbox (cancelled). Full clean build must run outside sandbox ACLs (§E.4–E.5). | **BLOCKED** |
| Production files unchanged | `git diff -- ../../Dockerfile ../../docker-compose.yml ../../.github/workflows/deploy-getxobelaeskola.yml docker-compose.yml docker-compose.staging.yml` -> **exit `0`**, empty diff; untracked `docker-compose.yml` & `docker-compose.staging.yml` preserved untouched. | **PASS** |
| Git state preserved | Verified via `git status -s` and `git diff --stat` (`47 files changed, 1764 insertions(+), 621 deletions(-)`): all pre-existing modified/untracked files (`GuardaMaterial`, `messages/es.json`, `public/sw.js`, 22 `layout.tsx`, `newsletter/status`, `homepage-perf-regressions.test.ts`, `PHASE_10_*.md`, `FINAL_SECURITY_PERFORMANCE_CLOSURE.md`) preserved; no destructive Git commands run; only M1–M3 scoped files + this audit report touched. | **PASS** |

---

## E. Manual Operator Requirements

The following external and outside-sandbox checks were **not** executed under `DEVELOP ONLY (No Deployment Authorized)` and remain mandatory before deploying `develop`:

1. **Google Cloud Console (OAuth 2.0 Client ID — Manual Check Only):**
   - Navigate to **APIs & Services -> Credentials -> OAuth 2.0 Client ID**.
   - Confirm **Authorized redirect URIs** includes the isolated DEVELOP Supabase callback (NOT the Next.js route):
     - `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`
   - Confirm **Authorized redirect URIs** preserves the existing production Supabase callback untouched:
     - `https://xbledhifomblirxurtyv.supabase.co/auth/v1/callback`
   - Confirm **Authorized JavaScript origins** includes:
     - `https://develop.controlmanager.cloud` (and `https://develop.getxobelaeskola.cloud` if aliased)
     - `http://localhost:3000`
     - Existing production origins (`https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`) preserved untouched.

2. **DEVELOP Supabase Dashboard (Manual Check Only):**
   - Navigate to **Authentication -> URL Configuration** in the isolated DEVELOP Supabase project (`<DEVELOP_SUPABASE_PROJECT_REF>`):
     - **Site URL:** `https://develop.controlmanager.cloud`
     - **Redirect URLs allow-list:**
       - `https://develop.controlmanager.cloud/api/auth/callback`
       - `https://develop.controlmanager.cloud/**`
       - `https://develop.getxobelaeskola.cloud/api/auth/callback` (if aliased)
       - `http://localhost:3000/api/auth/callback`
       - `http://127.0.0.1:3000/api/auth/callback`
   - Navigate to **Authentication -> Providers -> Google** and confirm the Google provider is enabled with valid OAuth Client ID and Client Secret.

3. **VPS `../.env.develop` Verification (Outside Local Scope — Do Not Inspect Locally):**
   - Verify on the VPS that `../.env.develop` exists, is non-empty, is a non-symlink isolated file (distinct from `$PROD_DIR/.env`, `../.env.production`, and `../.env`), and defines:
     - Isolated DEVELOP `NEXT_PUBLIC_SUPABASE_URL=https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co`
     - Matching DEVELOP `NEXT_PUBLIC_SUPABASE_ANON_KEY` JWT (`ref` = `<DEVELOP_SUPABASE_PROJECT_REF>`)
     - Matching DEVELOP `SUPABASE_SERVICE_ROLE_KEY` JWT (`ref` = `<DEVELOP_SUPABASE_PROJECT_REF>`)
     - `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`
     - `APP_ENV=develop`
     - `NEXT_PUBLIC_APP_ENV=develop`
     - **Zero** occurrences of production project reference `xbledhifomblirxurtyv` or production domains (`getxobelaeskola.com`, bare/www `getxobelaeskola.cloud`).

4. **Optional Local Clean Next.js Build Outside Windows Sandbox ACLs:**
   Run in an elevated/writable PowerShell session inside `c:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web` using isolated DEVELOP credentials:
   ```powershell
   Remove-Item -Recurse -Force .next
   $env:NEXT_TELEMETRY_DISABLED = '1'
   $env:APP_ENV = 'develop'
   $env:NEXT_PUBLIC_APP_ENV = 'develop'
   $env:NEXT_PUBLIC_APP_URL = 'https://develop.controlmanager.cloud'
   $env:NEXT_PUBLIC_SUPABASE_URL = 'https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co'
   $env:NEXT_PUBLIC_SUPABASE_ANON_KEY = '<DEVELOP_ANON_JWT>'
   $env:SUPABASE_SERVICE_ROLE_KEY = '<DEVELOP_SERVICE_ROLE_JWT>'
   npm run build
   npx tsc --noEmit --incremental false
   npm run lint
   ```

5. **VPS Docker Build & Post-Deploy Smoke Verification (When Operator Authorizes Deployment):**
   ```bash
   docker compose -p getxo-develop -f docker-compose.develop.yml build --no-cache web-develop
   docker compose -p getxo-develop -f docker-compose.develop.yml up -d web-develop
   ```
   After startup on `https://develop.controlmanager.cloud`, verify:
   - End-to-end Google OAuth login, email signup confirmation, password reset, and logout remain on `https://develop.controlmanager.cloud` (zero redirects to `getxobelaeskola.com`).
   - `Cache-Control` response headers match policy on `/videos/*` (`public, max-age=604800, stale-while-revalidate=86400`), `/images/_r/*` (`public, max-age=604800, stale-while-revalidate=86400`), `/sw.js` (`public, max-age=0, must-revalidate`), and HTML routes (no public `Cache-Control`).
   - HTTP `206 Partial Content` Range requests succeed on `/videos/*.mp4` without Traefik compression interference.

---

## F. Final Decision Gate

### **Decision: CONDITIONAL PASS**

#### Evidence Supporting Code & Local Verification Readiness (Why Not `FAIL`)
1. **Zero Fail-Closed Gaps Remaining in Code or Pipeline:** Every identified production fallback and validation bypass in `origin-resolver.ts`, `oauth-redirect.ts`, `callback/route.ts`, `logout/route.ts`, `GoogleAuthButton.tsx`, `RegisterForm.tsx`, `ForgotPasswordClient.tsx`, `env-validation.mjs`/`.d.ts`, `admin.ts`, `client.ts`, `server.ts`, `middleware.ts`, `next.config.mjs`, `Dockerfile.develop`, `docker-compose.develop.yml`, and `deploy-develop.yml` has been closed.
2. **Gate 1 Verification (`GATE_RESULT.md`):**
   - `105/105` focused regression tests pass across `6` suites (`exit 0`, `+40` new tests).
   - `540/560` full-suite tests pass (`87 passed | 6 failed (93)` files), matching the exact pre-existing `6`-file / `20`-test baseline with **`0` regressions**.
   - `0` TypeScript errors across `5528` files in `src/` (only 2 pre-existing stale `.next/types` errors in read-only `.next`).
   - `0` ESLint errors across all `16` M1/M2/M3 files (`npx eslint --no-cache`, `exit 0`).
   - Live `APP_ENV=develop npx next build` failed fast (`exit 1`) rejecting `xbledhifomblirxurtyv` without printing secrets; `createNextConfig` failed fast rejecting missing `NEXT_PUBLIC_APP_URL`.
   - Protected production files and pre-existing workspace state are 100% intact.
3. **Gate 2 Verification:**
   - **Cold-Start Code Reviewer:** **`PASS`** (all invariants, Webpack static `process.env.NEXT_PUBLIC_*` reads, Edge-safe middleware env construction, secret hygiene, and non-`source` CI checks confirmed).
   - **Empirical Challenger:** **`PASS`** (**`72/72`** independent empirical probes passed across OAuth/origin/route/component isolation and Supabase/`admin.ts`/`createNextConfig` isolation).

#### Exact Reasons Why Decision Is `CONDITIONAL PASS` (Rather Than Unconditional `PASS`)
1. **Clean `.next` Build & `npm run lint` Blocked by Windows Sandbox ACLs:** Pre-existing `(RX)` read-only ACLs on `.next` and `tsconfig.tsbuildinfo` (plus `.env.local` carrying production Supabase credentials) prevented executing an end-to-end clean `.next` build and `next lint` cache write inside the sandbox (`EPERM`).
2. **External Console & VPS Checks Out of Scope (`DEVELOP ONLY`):** Google Cloud Console OAuth 2.0 Client settings, DEVELOP Supabase Dashboard URL configuration, VPS `../.env.develop` validation, and the VPS `Dockerfile.develop` build + live smoke checks were intentionally not executed and remain mandatory operator preconditions before deployment.

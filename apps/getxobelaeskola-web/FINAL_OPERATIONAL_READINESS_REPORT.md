# Final DEVELOP Operational Readiness Verification Report

- **Project / Repo:** Getxo Bela Eskola / ControlManager (`c:\Users\User\Desktop\agenc-ia`)
- **Application:** `apps/getxobelaeskola-web`
- **Live Branch (`git branch --show-current`):** `develop`
- **Live `HEAD` (`git rev-parse HEAD`):** `4b07ecc66860229f66796f65f6070fdf75042ae2`
- **Baseline Audit Reference:** `FINAL_DEVELOP_READINESS_AUDIT.md` (baseline commit `67cd871eef129b3e63f4c139e5d22f76bb5f74f6`, `CONDITIONAL PASS`) & `FINAL_SECURITY_PERFORMANCE_CLOSURE.md`
- **Verification Mode:** `DEVELOP ONLY` (Operational Verification Only — No Code Edits, No ACL Changes, No Remote Access, No Deployment Authorized)
- **Target DEVELOP URL:** `https://develop.controlmanager.cloud`
- **Protected Production URL:** `https://getxobelaeskola.com` (Untouched)
- **Verification Date:** `2026-12-16`

---

### A. Executive decision

**Decision: `FAIL`**

Although core DEVELOP OAuth/Supabase runtime isolation modules and CI/Docker pre-flight guards remain present on disk and all protected production files remain completely untouched, the live `develop` working tree at `HEAD` `4b07ecc66860229f66796f65f6070fdf75042ae2` currently **fails** operational readiness verification for two classes of reasons:

1. **Live Code/Git Regression Blocking Config Parsing & Security/Cache Tests (`UU` Unmerged Conflicts):**
   - `git status -s` and `Select-String` confirm unresolved Git merge conflicts (`UU`) in:
     - `next.config.mjs` (conflict markers at lines `24`, `94`, and `125`), where the `<<<<<<< Updated upstream` block re-introduces a legacy `xbledhifomblirxurtyv` fallback / legacy anon key reference near lines `61`–`62` (exact line reference only; raw key omitted per secret-hygiene rules).
     - `src/components/sections/Section1Hero.tsx` (conflict markers at lines `397`, `442`, and `483`).
   - Running the canonical 6-file regression suite live (`npx vitest run src/lib/supabase/env-validation.test.ts src/lib/auth/oauth-redirect.test.ts src/lib/asset-cache-policy.test.ts src/app/api/auth/callback/route.test.ts src/lib/api-headers.test.ts src/app/api/newsletter/status/route.test.ts --reporter=dot`) exited **`1`** with **`2 failed | 4 passed (6)`** test files and **`74 passed (74)`** tests (`7.70s`):
     - `src/lib/asset-cache-policy.test.ts`: **FAILED** (`RollupError: Parse failure: Merge conflict marker encountered. At file: /next.config.mjs:24:0`).
     - `src/lib/supabase/env-validation.test.ts`: **FAILED** (`RollupError: Parse failure: Merge conflict marker encountered. At file: /next.config.mjs:24:0`).
     - The other 4 suites (`oauth-redirect.test.ts`, `callback/route.test.ts`, `api-headers.test.ts`, `newsletter/status/route.test.ts`) passed **`74/74`** tests (for historical context, `FINAL_DEVELOP_READINESS_AUDIT.md` at `67cd871e` passed `6/6` files / `105/105` tests before the `UU` conflicts appeared).
2. **Four External / Sandbox Operational Blockers Remain Unverified:**
   - **Workstream A (Google Cloud Console OAuth):** **`BLOCKED`** (external console inaccessible; `gcloud` CLI and Google Cloud MCP unavailable).
   - **Workstream B (DEVELOP Supabase Dashboard):** **`BLOCKED`** (external dashboard inaccessible; `supabase` CLI, Supabase MCP, and `.env*` files unavailable).
   - **Workstream C (VPS `../.env.develop`):** **`UNVERIFIED`** (no SSH/remote VPS access authorized; all 9 runtime `../.env.develop` checks unverified).
   - **Workstream D (Clean Production-Mode Build):** **`BLOCKED`** (Windows `(RX)` read-only sandbox ACLs on `.next` and `tsconfig.tsbuildinfo`, `UU` conflict + immutability of `next.config.mjs`, and `.env.local` containing production ref `xbledhifomblirxurtyv`).

---

### B. Verification matrix

| Area | Status | Evidence | Completion |
|---|---|---|---:|
| OAuth Google Cloud | **BLOCKED** | External Google Cloud Console inaccessible; `gcloud` CLI not installed; no Google Cloud MCP available; all 4 Workstream A determinations `BLOCKED`; local code expectations verified (`src/lib/auth/oauth-redirect.ts`, `src/components/auth/GoogleAuthButton.tsx`, `src/lib/security/origin-resolver.ts`, `src/app/api/auth/callback/route.ts`). | 25% |
| Supabase DEVELOP | **BLOCKED** | External Supabase Dashboard inaccessible; `supabase` CLI not installed; no Supabase MCP available; `.env*` off-limits; all 5 Workstream B checks `BLOCKED`; `src/lib/supabase/env-validation.mjs`, `admin.ts`, `client.ts`, `server.ts`, `middleware.ts`, and CI guards intact on disk, but `src/lib/supabase/env-validation.test.ts` fails parsing `next.config.mjs` `UU` conflict. | 25% |
| VPS environment | **UNVERIFIED** | No SSH/remote access authorized; all 9 `../.env.develop` runtime requirements explicitly marked `UNVERIFIED`; CI/Docker enforcement verified in `../../.github/workflows/deploy-develop.yml`, `../../Dockerfile.develop`, and `../../docker-compose.develop.yml`. | 30% |
| Clean build | **BLOCKED** | Blocked locally by Windows `(RX)` ACLs on `.next` (`CodexSandboxUsers:(I)(OI)(CI)(RX)`) and `tsconfig.tsbuildinfo` (`(I)(RX)`), `next.config.mjs` immutability + `UU` conflict markers (`24`, `94`, `125`), `.env.local` prod ref `xbledhifomblirxurtyv`, and prohibition on overwriting build artifacts or modifying Git state. | 0% |
| Security isolation | **FAIL** | `next.config.mjs` (lines `24`, `94`, `125`; legacy `xbledhifomblirxurtyv` fallback inside `<<<<<<< Updated upstream` near lines `61`–`62`) and `src/components/sections/Section1Hero.tsx` (lines `397`, `442`, `483`) contain unresolved `UU` conflicts; live Vitest exited `1` (`2 failed \| 4 passed (6)` files, `74 passed (74)` tests in `7.70s` — `asset-cache-policy.test.ts` & `env-validation.test.ts` fail with `RollupError` on `next.config.mjs:24:0`; 4 suites pass `74/74`; baseline `67cd871e` previously passed `105/105`). | 67% |
| Production protection | **PASS** | Empty `git diff` (`exit 0`) on tracked production files (`../../Dockerfile`, `../../docker-compose.yml`, `../../.github/workflows/deploy-getxobelaeskola.yml`); `git status -s -- docker-compose.yml docker-compose.staging.yml` + `Get-Item` confirm both untracked production files remain `??` and intact (`1520` bytes and `857` bytes, `27/11/2026`); zero `.env*` modifications. | 100% |

---

### Supporting Workstream A–E Evidence Breakdown

#### Workstream A — Google Cloud OAuth (`BLOCKED`)
- **Tooling & Console Availability Check:** `Get-Command gcloud, supabase, gh, docker` confirms `gcloud` and `supabase` are not installed; no Google Cloud MCP server is configured; no local non-secret documentation records the live Google Cloud OAuth 2.0 Client ID or `<DEVELOP_SUPABASE_PROJECT_REF>`.
- **Verified Local Application Expectations:** `src/lib/auth/oauth-redirect.ts` (`resolveClientAppUrl`, `buildAuthCallbackUrl`), `src/components/auth/GoogleAuthButton.tsx`, `src/lib/security/origin-resolver.ts` (`getPublicOrigin`), and `src/app/api/auth/callback/route.ts` require `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud` (with `http://localhost:3000` allowed only outside `NODE_ENV=production`) and initiate Supabase Google OAuth expecting Google Cloud Authorized redirect URI `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`.
- **All 4 Workstream A Determinations:**
  1. **Whether the DEVELOP OAuth client exists:** **`BLOCKED`** — Google Cloud Console (`APIs & Services -> Credentials -> OAuth 2.0 Client ID`) is inaccessible in this environment (`gcloud` CLI and Google Cloud MCP unavailable).
  2. **Whether its redirect URI points to the DEVELOP Supabase project (`https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`):** **`BLOCKED`** — External console inaccessible, and `<DEVELOP_SUPABASE_PROJECT_REF>` cannot be read without `.env*` or console access.
  3. **Whether production and DEVELOP OAuth configurations are isolated:** **`BLOCKED`** — Cannot inspect Google Cloud Console OAuth 2.0 Client list or verify Authorized JavaScript origins (`https://develop.controlmanager.cloud`, optional approved DEVELOP alias, `http://localhost:3000`) and untouched production origins/redirect URI (`https://xbledhifomblirxurtyv.supabase.co/auth/v1/callback`).
  4. **Whether any missing configuration prevents OAuth from working:** **`BLOCKED`** externally (missing console verification), and additionally **code-blocked** locally because `next.config.mjs` currently fails to parse due to `UU` merge conflict markers, preventing DEVELOP build-time `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_APP_ENV` propagation.

#### Workstream B — Supabase DEVELOP (`BLOCKED`)
- **Tooling & Console Availability Check:** `supabase` CLI is unavailable, no Supabase MCP server is configured, and `.env*` inspection is strictly prohibited.
- **Verified Code & CI Expectations:** `src/lib/supabase/env-validation.mjs` (`FORBIDDEN_PROD_SUPABASE_REF = 'xbledhifomblirxurtyv'`), `src/lib/supabase/admin.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/middleware.ts`, `../../Dockerfile.develop`, and `../../.github/workflows/deploy-develop.yml` enforce non-empty, non-prod, matching-`ref` DEVELOP Supabase configuration, while `oauth-redirect.ts` requires callback allow-listing for `https://develop.controlmanager.cloud/api/auth/callback` (plus `https://develop.controlmanager.cloud/**` and localhost callbacks). However, `src/lib/supabase/env-validation.test.ts` currently fails at transform time due to the `UU` conflict in `next.config.mjs`.
- **All 5 Workstream B Checks:**
  1. **Google provider configuration:** **`BLOCKED`** — Cannot inspect DEVELOP Supabase Dashboard (`Authentication -> Providers -> Google`) to confirm the Google provider is enabled with valid credentials.
  2. **OAuth client isolation:** **`BLOCKED`** — Cannot compare DEVELOP Supabase Google provider Client ID / Secret against production (`xbledhifomblirxurtyv`).
  3. **Project reference consistency:** **`BLOCKED`** in live Dashboard / `.env*` — Code/CI enforces JWT `ref` === URL `<project-ref>` via `env-validation.mjs`, `admin.ts`, `Dockerfile.develop`, and `deploy-develop.yml`, but live Dashboard / `.env.develop` values cannot be inspected.
  4. **Whether the project is independent from production (`xbledhifomblirxurtyv`):** **`BLOCKED`** in live Dashboard / `.env*` — Runtime modules and CI scripts reject `xbledhifomblirxurtyv`, though `next.config.mjs` currently retains a legacy `xbledhifomblirxurtyv` fallback inside its `UU` conflict `<<<<<<< Updated upstream` block.
  5. **Whether the required redirect URLs (`https://develop.controlmanager.cloud/api/auth/callback`, `https://develop.controlmanager.cloud/**`, and relevant localhost callbacks) and Site URL (`https://develop.controlmanager.cloud`) are present:** **`BLOCKED`** — `Authentication -> URL Configuration` in the DEVELOP Supabase Dashboard is inaccessible.

#### Workstream C — VPS Environment Readiness (`UNVERIFIED`)
- **Documented CI / Docker Pre-Flight Enforcement (Verified Locally):**
  - `../../.github/workflows/deploy-develop.yml` verifies `../.env.develop` exists and is non-empty, checks `readlink -f` uniqueness against `$PROD_DIR/.env`, `../.env.production`, and `../.env`, symlinks `.env -> ../.env.develop`, extracts `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, and `SUPABASE_SERVICE_ROLE_KEY` via `awk` (`extract_env_val`, without `source`-ing or logging secrets), rejects `xbledhifomblirxurtyv` and production app domains, runs `assertValidDevelopSupabaseEnv` + `assertValidDevelopAppUrl(..., { requireHttps: true })`, and `unset`s temporary vars before `docker compose -p getxo-develop -f docker-compose.develop.yml up -d --build web-develop`.
  - `../../docker-compose.develop.yml` enforces `${VAR:?...}` required non-empty values for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` (build args + runtime `environment`), sets `NODE_ENV=production`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, and configures Traefik routing for `Host(\`develop.controlmanager.cloud\`)` with `X-Robots-Tag=noindex, nofollow` and compression exclusion for `video/mp4,video/webm,image/webp,image/avif`.
  - `../../Dockerfile.develop` sets `APP_ENV=develop` / `NEXT_PUBLIC_APP_ENV=develop`, deletes copied `.env*` files in `builder`, checks non-empty build args, and runs `assertValidDevelopSupabaseEnv` + `assertValidDevelopAppUrl(..., { requireHttps: true })` prior to `npm run build --workspace=apps/getxobelaeskola-web`.
- **All 9 VPS `../.env.develop` Runtime Items (No SSH / Remote Access Authorized):**
  1. `../.env.develop` exists on the VPS: **`UNVERIFIED`**
  2. `../.env.develop` is not a symlink itself: **`UNVERIFIED`** *(Note: `deploy-develop.yml` validates `readlink -f` uniqueness against prod/generic `.env` files, not whether `../.env.develop` is itself a regular non-symlink file.)*
  3. `../.env.develop` is isolated from production configuration: **`UNVERIFIED`**
  4. `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`: **`UNVERIFIED`** *(Note: `deploy-develop.yml` pattern permits `https://develop.*`, so exact `develop.controlmanager.cloud` match must be verified on the VPS.)*
  5. `APP_ENV=develop` in `../.env.develop`: **`UNVERIFIED`**
  6. `NEXT_PUBLIC_APP_ENV=develop` in `../.env.develop`: **`UNVERIFIED`**
  7. Supabase URL points to the DEVELOP project: **`UNVERIFIED`**
  8. Anon JWT and service-role JWT references match the DEVELOP project: **`UNVERIFIED`**
  9. No production Supabase reference (`xbledhifomblirxurtyv`) or production domain is used: **`UNVERIFIED`**

#### Workstream D — Clean Build Verification (`BLOCKED`)
A clean Next.js production-mode build (`npm run build` / `npx next build`) **cannot** be safely executed in the local environment for 5 verified reasons:
1. **Windows Read-Only `(RX)` Sandbox ACLs on `.next` and `tsconfig.tsbuildinfo`:** Live `icacls` confirms `DESKTOP-M74D9TU\CodexSandboxUsers:(I)(OI)(CI)(RX)` on `.next` and `DESKTOP-M74D9TU\CodexSandboxUsers:(I)(RX)` on `tsconfig.tsbuildinfo`. Safety rules forbid modifying ACLs/permissions/ownership (`FINAL_DEVELOP_READINESS_AUDIT.md` already documented `EPERM` on `npm run lint` and >3m18s stall on `.next` writes in this sandbox).
2. **`next.config.mjs` Unresolved `UU` Merge Conflict & Immutability Rule:** `next.config.mjs` has unresolved conflict markers at lines `24`, `94`, and `125` and cannot be parsed by Node/Next.js; modifying `next.config.mjs` or `distDir` is prohibited in this verification mission.
3. **`.env.local` Holds Production Supabase Credentials (`xbledhifomblirxurtyv`):** As established in `FINAL_DEVELOP_READINESS_AUDIT.md` §C.1, invoking `APP_ENV=develop npx next build` against local `.env.local` aborts (`exit 1`) in `assertValidDevelopSupabaseEnv`.
4. **No Isolated DEVELOP Credentials Available Without Violating `.env*` / Secret Rules:** Reading or modifying `.env*` files is prohibited, and real DEVELOP Supabase credentials do not exist in the local non-secret workspace.
5. **Preserve Existing Build Artifacts & Git State:** `ORIGINAL_REQUEST.md` §6 and Safety Rules explicitly forbid overwriting existing `.next` build artifacts or altering Git state.

#### Workstream E — Final Security Review (`FAIL` on Live Tree / `PASS` on Production Protection)
Evaluation against the live workspace (`HEAD` `4b07ecc66860229f66796f65f6070fdf75042ae2`) and live Vitest output (`2 failed | 4 passed (6)` files, `74 passed (74)` tests, `7.70s`):
1. **DEVELOP OAuth fails closed when configuration is missing or invalid (`PARTIAL — BROKEN IN next.config.mjs`):** Intact and verified in `src/lib/supabase/env-validation.mjs`, `src/lib/auth/oauth-redirect.ts`, `src/lib/security/origin-resolver.ts`, `src/components/auth/GoogleAuthButton.tsx`, `src/components/auth/RegisterForm.tsx`, `src/app/[locale]/auth/forgot-password/ForgotPasswordClient.tsx`, `../../Dockerfile.develop`, `../../docker-compose.develop.yml`, and `../../.github/workflows/deploy-develop.yml`; **BROKEN** in `next.config.mjs` due to `UU` conflict markers (lines `24`, `94`, `125`).
2. **Production OAuth origins are rejected in DEVELOP (`INTACT IN RUNTIME MODULES`):** `isProductionAppHost` / `isProductionAppOrigin` in `env-validation.mjs`, `origin-resolver.ts`, and `oauth-redirect.ts` reject `getxobelaeskola.com`, `www.getxobelaeskola.com`, `getxobelaeskola.cloud`, `www.getxobelaeskola.cloud`, `*.getxobelaeskola.com`, and trailing-dot FQDNs (verified by `oauth-redirect.test.ts` and `callback/route.test.ts` passing live).
3. **Supabase production project reference (`xbledhifomblirxurtyv`) is rejected (`PARTIAL — COMPROMISED IN next.config.mjs UU CONFLICT`):** Enforced in `env-validation.mjs`, `admin.ts`, `client.ts`, `server.ts`, `middleware.ts`, `src/app/api/notion/sync/route.ts`, `../../Dockerfile.develop`, and `../../.github/workflows/deploy-develop.yml`; **COMPROMISED** on the live tree because `next.config.mjs`'s `<<<<<<< Updated upstream` conflict block retains a legacy `xbledhifomblirxurtyv` fallback (lines `61`–`62`) and breaks `src/lib/supabase/env-validation.test.ts` (`RollupError` at `next.config.mjs:24:0`).
4. **Supabase service-role JWT validation is enforced (`INTACT`):** `createAdminClient()` in `src/lib/supabase/admin.ts` enforces non-missing, non-placeholder, valid-JWT, matching-`ref`, non-`xbledhifomblirxurtyv` `SUPABASE_SERVICE_ROLE_KEY` at DEVELOP runtime (`src/app/api/certificates/verify/[hash]/route.ts` delegates to `createAdminClient()`).
5. **Callback and logout routes fail safely (`INTACT`):** `src/app/api/auth/callback/route.ts` (`GET`) and `src/app/api/auth/logout/route.ts` (`POST`) wrap `getPublicOrigin(request)` in `try/catch` and return HTTP `500` JSON with `Cache-Control: no-store`, no `Location` header, and without calling `exchangeCodeForSession` or `signOut` (verified live in `callback/route.test.ts`).
6. **No production fallback exists for DEVELOP (`PARTIAL — BROKEN IN next.config.mjs UU CONFLICT`):** Zero production fallbacks remain in `origin-resolver.ts`, `oauth-redirect.ts`, `notion/sync/route.ts`, `Dockerfile.develop`, or `docker-compose.develop.yml`; **BROKEN** in `next.config.mjs` due to the unresolved `UU` conflict block re-exposing legacy defaults.
7. **Cache headers remain appropriate (`BROKEN BY next.config.mjs UU CONFLICT`):** `public/sw.js`, `src/app/api/newsletter/status/route.ts`, `src/lib/api-headers.ts` (live suites `api-headers.test.ts` and `newsletter/status/route.test.ts` passing), and `../../docker-compose.develop.yml` Traefik rules remain intact, **but** `next.config.mjs` is unparseable due to `UU` conflict markers and fails `src/lib/asset-cache-policy.test.ts` (`RollupError` at `next.config.mjs:24:0`).
8. **Production files remain untouched (`INTACT`):**
   - `git diff -- ../../Dockerfile ../../docker-compose.yml ../../.github/workflows/deploy-getxobelaeskola.yml` returned empty output (`exit 0`).
   - `git status -s -- docker-compose.yml docker-compose.staging.yml` and `Get-Item` confirm both untracked app-level files remain `??` and unmodified (`docker-compose.yml`: `1520` bytes; `docker-compose.staging.yml`: `857` bytes; both `27/11/2026`).

---

### C. Outstanding blockers

1. **Blocker 1 — Unresolved `UU` Merge Conflicts in `next.config.mjs` and `src/components/sections/Section1Hero.tsx` (Critical Code/Git Blocker — Workstream E)**
   - **Impact:** `next.config.mjs` (conflict markers at lines `24`, `94`, `125`) is syntactically unparseable, re-exposes legacy `xbledhifomblirxurtyv` fallback defaults in `<<<<<<< Updated upstream` (lines `61`–`62`), breaks `src/lib/asset-cache-policy.test.ts` and `src/lib/supabase/env-validation.test.ts` (`2 failed | 4 passed (6)`), and prevents any Next.js build or deployment. `src/components/sections/Section1Hero.tsx` (conflict markers at lines `397`, `442`, `483`) also prevents compilation.
   - **Exact Manual Operator Action:** Resolve the `UU` merge conflicts in `next.config.mjs` (retaining the fail-closed `createNextConfig` / `resolveNextPublicSupabaseEnv` / `assertValidDevelopAppUrl` / `buildAssetHeaders` implementation with zero legacy `xbledhifomblirxurtyv` fallbacks) and `src/components/sections/Section1Hero.tsx`, stage the resolved files (`git add`), verify `Select-String` finds zero `<<<<<<<` / `=======` / `>>>>>>>` markers, and re-run the 6 focused regression suites to restore `6 passed (6)` / `105 passed (105)`.

2. **Blocker 2 — Google Cloud Console OAuth 2.0 Verification (Workstream A)**
   - **Impact:** DEVELOP Google OAuth sign-in cannot be verified end-to-end and could fail at Google's authorization step (`redirect_uri_mismatch` or unauthorized origin) or risk cross-environment misconfiguration.
   - **Exact Manual Operator Action:** In Google Cloud Console (**APIs & Services -> Credentials -> OAuth 2.0 Client ID**), verify an isolated DEVELOP OAuth 2.0 Client exists with:
     - **Authorized JavaScript origins:** `https://develop.controlmanager.cloud` (plus any approved DEVELOP alias if applicable) and `http://localhost:3000`.
     - **Authorized redirect URI:** `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback`.
     - Confirm production origins (`https://getxobelaeskola.com`, `https://www.getxobelaeskola.com`, `https://getxobelaeskola.cloud`) and production Supabase callback (`https://xbledhifomblirxurtyv.supabase.co/auth/v1/callback`) remain isolated and untouched.

3. **Blocker 3 — DEVELOP Supabase Dashboard Verification (Workstream B)**
   - **Impact:** Without confirming DEVELOP Supabase URL Configuration and Google Provider settings, Supabase may reject `https://develop.controlmanager.cloud/api/auth/callback` or fail Google OAuth exchange.
   - **Exact Manual Operator Action:** In the isolated DEVELOP Supabase Dashboard (`<DEVELOP_SUPABASE_PROJECT_REF>`, distinct from `xbledhifomblirxurtyv`):
     - Under **Authentication -> URL Configuration**, confirm **Site URL** is `https://develop.controlmanager.cloud` and **Redirect URLs** includes `https://develop.controlmanager.cloud/api/auth/callback`, `https://develop.controlmanager.cloud/**`, and required localhost callback URLs (`http://localhost:3000/api/auth/callback`, `http://127.0.0.1:3000/api/auth/callback`).
     - Under **Authentication -> Providers -> Google**, confirm Google is enabled with the isolated DEVELOP OAuth Client ID and Client Secret.

4. **Blocker 4 — VPS `../.env.develop` Runtime Environment Verification (Workstream C)**
   - **Impact:** All 9 runtime VPS environment requirements are `UNVERIFIED`. A missing, symlinked, or misconfigured `../.env.develop` on the VPS will either fail `deploy-develop.yml` pre-flight validation or prevent container startup.
   - **Exact Manual Operator Action:** On the VPS host (outside `$PROD_DIR`), inspect `../.env.develop` metadata and non-secret keys (without printing secrets) to verify all 9 items:
     - `test -f ../.env.develop` (exists, non-empty, and `! -L ../.env.develop` so it is a regular file, not a symlink).
     - `readlink -f ../.env.develop` is distinct from `$PROD_DIR/.env`, `../.env.production`, and `../.env`.
     - `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`.
     - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` all match `<DEVELOP_SUPABASE_PROJECT_REF>` and contain zero occurrences of `xbledhifomblirxurtyv` or production domains (`getxobelaeskola.com`, bare/www `getxobelaeskola.cloud`).

5. **Blocker 5 — Clean Production-Mode `next build` Verification (Workstream D)**
   - **Impact:** No clean `next build` has been verified on the current tree (blocked locally by `(RX)` `.next` / `tsconfig.tsbuildinfo` ACLs, `UU` `next.config.mjs`, and `.env.local` prod credentials), leaving bundle compilation and standalone tracing unverified after the conflicts.
   - **Exact Manual Operator Action:** After resolving Blocker 1 (`UU` conflicts), run a clean build outside the Windows `(RX)` sandbox ACLs using isolated DEVELOP credentials (`npm run build`, `npx tsc --noEmit --incremental false`, `npm run lint`), or execute the isolated DEVELOP Docker build on the VPS (`docker compose -p getxo-develop -f docker-compose.develop.yml build --no-cache web-develop`) once Blockers 2–4 are verified.

---

### D. Deployment readiness

1. **Is DEVELOP technically ready?**
   **No.** While core OAuth/Supabase runtime isolation guards (`origin-resolver.ts`, `oauth-redirect.ts`, `env-validation.mjs`, `admin.ts`, `client.ts`, `server.ts`, `middleware.ts`, `callback/route.ts`, `logout/route.ts`) and CI/Docker checks (`deploy-develop.yml`, `Dockerfile.develop`, `docker-compose.develop.yml`) exist on disk and `4/6` focused suites pass (`74/74` tests), unresolved `UU` merge conflicts in `next.config.mjs` and `src/components/sections/Section1Hero.tsx` break `next.config.mjs` syntax and fail `2/6` regression suites (`asset-cache-policy.test.ts` and `env-validation.test.ts`), and all external/VPS/clean-build prerequisites remain unverified.
2. **Is OAuth fully operational?**
   **No.** External Google Cloud Console (Workstream A) and DEVELOP Supabase Dashboard (Workstream B) configurations are **`BLOCKED`**, and locally `next.config.mjs` cannot parse due to `UU` conflict markers to inject `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_APP_ENV` at build time.
3. **Is Supabase isolation verified?**
   **No (Failed on Working Tree / Blocked Externally).** Application modules (`env-validation.mjs`, `admin.ts`, `client.ts`, `server.ts`, `middleware.ts`) and `deploy-develop.yml` / `Dockerfile.develop` guards remain intact, **but** `next.config.mjs` currently contains a `UU` conflict block (`<<<<<<< Updated upstream`, lines `61`–`62`) re-exposing a legacy `xbledhifomblirxurtyv` fallback and causing `src/lib/supabase/env-validation.test.ts` to fail with `RollupError`. Live DEVELOP Supabase Dashboard isolation (`BLOCKED`) and VPS `../.env.develop` keys (`UNVERIFIED`) are also not yet verified.
4. **Is the VPS environment verified?**
   **No (`UNVERIFIED`).** No SSH or remote access was authorized; all 9 `../.env.develop` requirements remain **`UNVERIFIED`**, with only CI/Docker pre-flight enforcement (`deploy-develop.yml`, `Dockerfile.develop`, `docker-compose.develop.yml`) verified in repository files.
5. **Is a clean production-mode build verified?**
   **No (`BLOCKED`).** A clean build cannot execute safely in this sandbox due to Windows `(RX)` read-only ACLs on `.next` and `tsconfig.tsbuildinfo`, unresolved `UU` conflict markers + immutability of `next.config.mjs`, `.env.local` carrying production credentials (`xbledhifomblirxurtyv`), and the prohibition on modifying build artifacts or Git state.
6. **What must happen before deployment can be authorized?**
   The operator must complete these steps in order:
   1. Resolve the `UU` merge conflicts in `next.config.mjs` (removing any legacy `xbledhifomblirxurtyv` fallback) and `src/components/sections/Section1Hero.tsx`, then re-run the 6 focused regression suites (`6 passed (6)`, `105 passed (105)`), `npx tsc --noEmit --incremental false`, and `npm run lint` in a writable environment.
   2. Verify Google Cloud Console OAuth 2.0 Client origins and `https://<DEVELOP_SUPABASE_PROJECT_REF>.supabase.co/auth/v1/callback` redirect URI (with production isolated and untouched).
   3. Verify DEVELOP Supabase Dashboard **Site URL** (`https://develop.controlmanager.cloud`), **Redirect URLs** allow-list, and **Google Provider** configuration (independent from `xbledhifomblirxurtyv`).
   4. Verify all 9 `../.env.develop` requirements on the VPS host (regular non-symlink file, isolated from prod, `APP_ENV=develop`, `NEXT_PUBLIC_APP_ENV=develop`, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`, matching DEVELOP Supabase URL/anon/service-role refs, zero prod refs/domains).
   5. Execute a clean production-mode build (`npm run build` outside `(RX)` ACLs or `docker compose -p getxo-develop -f docker-compose.develop.yml build --no-cache web-develop`) and, upon authorized deploy, run live smoke tests on `https://develop.controlmanager.cloud` covering Google OAuth, email signup/reset/logout, `Cache-Control` headers, and HTTP `206` Range requests on `/videos/*.mp4`.

---

### E. Final recommendation

**Recommendation: `NO-GO` (`FAIL` — Do NOT authorize DEVELOP deployment).**

Based strictly on live verification evidence:
- Deployment to `https://develop.controlmanager.cloud` is **blocked immediately** by unresolved `UU` merge conflicts in `next.config.mjs` (lines `24`, `94`, `125`) and `src/components/sections/Section1Hero.tsx` (lines `397`, `442`, `483`), which break config parsing, re-introduce legacy `xbledhifomblirxurtyv` fallback code inside `<<<<<<< Updated upstream`, and fail `2/6` focused security/cache regression suites (`asset-cache-policy.test.ts` and `env-validation.test.ts`).
- Even after resolving both `UU` conflicts and restoring `6/6` passing suites, authorization must remain withheld until the operator manually completes and verifies all 4 remaining operational prerequisites: **(1)** Google Cloud Console OAuth 2.0 Client isolation, **(2)** DEVELOP Supabase Dashboard URL/provider configuration, **(3)** VPS `../.env.develop` runtime verification (all 9 items), and **(4)** a clean production-mode DEVELOP build followed by post-deploy smoke verification.

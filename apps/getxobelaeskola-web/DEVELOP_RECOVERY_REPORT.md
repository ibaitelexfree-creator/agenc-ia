# DEVELOP Recovery Report

**Application:** `apps/getxobelaeskola-web`  
**Repository:** `C:\Users\User\Desktop\agenc-ia`  
**Branch / `HEAD`:** `develop` @ `4b07ecc66860229f66796f65f6070fdf75042ae2`  
**Report Date:** 2026-12-15  
**Scope:** Controlled local recovery of `next.config.mjs`, `Section1Hero.tsx`, and `src/app/[locale]/layout.tsx`; preservation of all existing working-tree/staged/untracked changes; security & test verification; no commits, no staging of unrelated files, no ACL mutations, no deployment.

---

## A. Executive Decision

**Decision: `RECOVERY PARTIAL`**

All three conflict/sync target files (`apps/getxobelaeskola-web/next.config.mjs`, `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx`, and `apps/getxobelaeskola-web/src/app/[locale]/layout.tsx`) are cleanly recovered on disk with zero conflict markers, all `112` pre-existing working-tree/staged/untracked entries are preserved intact, all `105/105` focused security regression tests pass (exit code `0`), and targeted ESLint (`--no-cache`) reports `0` errors.

However, the mission cannot be declared `RECOVERY SUCCESSFUL` under `ORIGINAL_REQUEST.md` §§7, 9, 10 because **Windows sandbox read-only `(RX)` ACLs** and **missing local isolated DEVELOP credentials** block completion of three required operational steps:
1. **Workstream E (`git add` index recovery) is `BLOCKED`:** `C:\Users\User\Desktop\agenc-ia\.git` and `.git\index` carry `DESKTOP-M74D9TU\CodexSandboxUsers:(I)(OI)(CI)(RX)`, preventing `.git/index.lock` creation (`Permission denied`). As a result, `next.config.mjs` and `Section1Hero.tsx` remain `UU` in the Git index and `layout.tsx` remains `MM` until an operator runs `git add` outside the read-only sandbox.
2. **`npm run lint` (`next lint`) is `BLOCKED`:** `apps/getxobelaeskola-web\.next` carries `CodexSandboxUsers:(I)(OI)(CI)(RX)`, causing `EPERM` when writing `.next\cache\eslint\.cache_knwk5b`.
3. **Clean production-mode DEVELOP `next build` is `BLOCKED`:** Both `.next` `(RX)` ACLs and the absence of isolated non-production DEVELOP Supabase credentials in the local sandbox (`.env.local` contains production credentials and was intentionally not read or used) prevent running a writable DEVELOP build.

---

## B. Conflict Resolution

All three target files were repaired surgically on disk without introducing conflict markers or discarding Stage 3 (`stash@{0}`) security/performance work.

| File | Pre-Edit Blob Hash | Post-Edit `git hash-object` | Index Status | Disk Status |
|---|---|---|---|---|
| `apps/getxobelaeskola-web/next.config.mjs` | `ef219ceb57712ed659187b08588c427b963fd421` (Stage 3) | `eacfe0b90f0b98ed07f9c4063648a6ae5c4a3919` | `UU` *(staging blocked by `.git` ACL)* | **Resolved** (`0` conflict markers) |
| `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` | `9b14878c212ca7dfd13e4bbc26046467cb228d9e` (Stage 3) | `e43669d2816467996b76ed31b2b8fc80163ea527` | `UU` *(staging blocked by `.git` ACL)* | **Resolved** (`0` conflict markers) |
| `apps/getxobelaeskola-web/src/app/[locale]/layout.tsx` | `40c01bdb6a08b14a7832c3881ddd7b9dd1e767d8` (Index) | `76b54dde8f17774a1d409dd75ebde5e38dc45cf4` | `MM` *(re-staging blocked by `.git` ACL)* | **Synchronized** (`0` conflict markers) |

### 1. `apps/getxobelaeskola-web/next.config.mjs` (Workstream A)
- **Baseline preserved (`ef219ceb`):** `ASSET_CACHE_POLICIES`, `buildAssetHeaders`, `createNextConfig`, `nextConfigFactory`, `resolveNextPublicSupabaseEnv`, `assertValidDevelopAppUrl`, `NEXT_PUBLIC_APP_ENV = 'develop'`, validated `NEXT_PUBLIC_APP_URL`, `productionBrowserSourceMaps: false`, `experimental.instrumentationHook: true`, conditional `transpilePackages` (`isCapacitor ? [...] : []`), and bounded mutable media caching (`MUTABLE_MEDIA_BOUNDED` on `/images/:path*`, `/images/_r/:path*`, `/videos/:path*`; `SERVICE_WORKER` on `/sw.js`).
- **Upstream additions restored (`1d358722` / Stage 2 `1e44b78a`):**
  - Line 47 `Content-Security-Policy`: `"frame-ancestors 'self' https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com https://getxobelaeskola.cloud https://www.getxobelaeskola.cloud https://*.getxobelaeskola.cloud"`.
  - Lines 80–81 `images.remotePatterns`: added `{ protocol: 'https', hostname: 'getxobelaeskola.com' }` and `{ protocol: 'https', hostname: 'www.getxobelaeskola.com' }` alongside the existing 6 patterns (`images.unsplash.com`, `images.pexels.com`, `**.supabase.co`, `getxobelaeskola.cloud`, `lh3.googleusercontent.com`, `modern.getxobelaeskola.cloud`).
- **Legacy removal & dynamic ESM Challenger verification (`phase-production-build`):**
  - `0` occurrences of `xbledhifomblirxurtyv`, `0` hardcoded anon JWT fallbacks, `0` `immutable` directives on `/images/_r/:path*`, `0` conflict markers.
  - Dynamic Node ESM import of `next.config.mjs` confirmed:
    - `[DEVELOP SUPABASE ISOLATION]` throw on missing URL/anon key, on `xbledhifomblirxurtyv`, and on mismatched JWT `ref`.
    - `[DEVELOP OAUTH ISOLATION]` throw on all `8` tested invalid/production `NEXT_PUBLIC_APP_URL` inputs.
    - Valid synthetic DEVELOP env resolves `NEXT_PUBLIC_APP_ENV='develop'`, `NEXT_PUBLIC_APP_URL='https://develop.controlmanager.cloud'`, `productionBrowserSourceMaps: false`, `experimental.instrumentationHook: true`, `transpilePackages: []` (and `6` `@capacitor/*` packages only when `IS_CAPACITOR='true'`), `8` `images.remotePatterns`, `.com` + `.cloud` CSP `frame-ancestors`, `MUTABLE_MEDIA_BOUNDED` headers, and `SERVICE_WORKER` on `/sw.js`.

### 2. `apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx` (Workstream B)
- **Baseline preserved (`9b14878c`):** `.hero-boat-layer` and `--boat-shift` responsive CSS media queries (lines 467–533), `cloudVideoRef` + `IntersectionObserver` (`threshold: 0.05`) + `!document.hidden` + `!prefersReducedMotion`, `usePrefersReducedMotion()`, immediate SSR visibility (`opacity: 1`), responsive `<source media="(max-width: 768px)">` / `<source media="(min-width: 769px)">`, `maxWidth: 'none'`, and `SailboatAccesoButton`.
- **Upstream alpha-mask assets restored (`c02ac477` / Stage 2 `3e2ae96f`):**
  - Line 403 (`image/avif`, `(max-width: 768px)`): `/images/home/parallax/velero_mobile_v2.avif?v=7`
  - Line 408 (`image/avif`, `(min-width: 769px)`): `/images/home/parallax/velero_desktop_v2.avif?v=7`
  - Line 414 (`image/webp`, `(max-width: 768px)`): `/images/home/parallax/velero_mobile_v2.webp?v=7`
  - Line 419 (`image/webp`, `(min-width: 769px)`): `/images/home/parallax/velero_desktop_v2.webp?v=7`
  - Line 422 (`<img>` fallback `src`): `/images/home/parallax/velero_desktop_v2.webp?v=7`
- **Obsolete code absent:** `0` occurrences of `aspect.width`, `boatRef`, `setBarcoLoaded`, `768w`, `1920w`, `?v=1` boat URLs, or conflict markers. All four `_v2` image files verified present on disk under `public/images/home/parallax/`.

### 3. `apps/getxobelaeskola-web/src/app/[locale]/layout.tsx` (Workstream C)
- **Baseline preserved:** `SHELL_NAMESPACES` / `pickMessages`, `cielo%20extendido%20v2.webp?v=3` and `tierra.webp?v=5` preloads (lines 49–50), `Navbar`, `Footer`, `viewport`, and `generateMetadata`.
- **Synchronized boat preloads (lines 51–52):**
  - Line 51: `<link rel="preload" href="/images/home/parallax/velero_mobile_v2.avif?v=7" as="image" type="image/avif" media="(max-width: 768px)" fetchPriority="high" />`
  - Line 52: `<link rel="preload" href="/images/home/parallax/velero_desktop_v2.avif?v=7" as="image" type="image/avif" media="(min-width: 769px)" fetchPriority="high" />`
- Matches `Section1Hero.tsx` `<picture>` AVIF `<source>` media queries and asset URLs 1:1.

---

## C. Git Integrity

Verified live after creating `DEVELOP_RECOVERY_REPORT.md` via `git -c core.fsmonitor=false -C C:\Users\User\Desktop\agenc-ia ...`:

| Metric | Value / Status | Notes |
|---|---|---|
| Current branch | `develop` | Intact |
| `HEAD` | `4b07ecc66860229f66796f65f6070fdf75042ae2` | Intact |
| `ORIG_HEAD` | `eb9caae261cc92366587da7a7ec4eebf4f99c8ee` | Intact |
| `stash@{0}` | `fdd0cc6900d77714e43facb309d4fa2bb76ce6fb` | Intact (`autostash`) |
| `stash@{1}` | `2def803eba474171a58c89cd131f4a6f6458cbe2` | Intact |
| `stash@{2}` | `7f97fb5aa79f113e349779625f636fc983a115d5` | Intact |
| `.git/AUTO_MERGE` | `True` (present) | Intact |
| Unmerged files (`UU`) | `2` files (`6` entries in `git ls-files -u`) | `next.config.mjs`, `Section1Hero.tsx` (disk clean; `git add` blocked by `.git` `(RX)` ACL) |
| Staged modified (`M `) | `40` | `layout.tsx` moved `M ` -> `MM` on disk edit |
| Partially staged (`MM`) | `3` | `courses/page.tsx`, `messages/es.json`, `layout.tsx` |
| Unstaged modified (` M`) | `13` | All preserved untouched |
| Untracked (`??`) | `55` | `54` baseline entries + this `DEVELOP_RECOVERY_REPORT.md` (`113` total status entries) |
| Protected production files | `0` diffs / untouched | Root `Dockerfile`, root `docker-compose.yml`, `.github/workflows/deploy-getxobelaeskola.yml` (`0` diff vs `HEAD`); `apps/getxobelaeskola-web/docker-compose.yml` & `docker-compose.staging.yml` (`??` untouched) |

- **Workstream E execution attempt & ACL evidence:**
  - Running `git -c core.fsmonitor=false -C C:\Users\User\Desktop\agenc-ia add -- apps/getxobelaeskola-web/next.config.mjs apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx "apps/getxobelaeskola-web/src/app/[locale]/layout.tsx"` failed with:
    `fatal: Unable to create 'C:/Users/User/Desktop/agenc-ia/.git/index.lock': Permission denied`
  - `Test-Path C:\Users\User\Desktop\agenc-ia\.git\index.lock` = `False` (no stale lock).
  - `icacls C:\Users\User\Desktop\agenc-ia\.git` and `.git\index` confirm `DESKTOP-M74D9TU\CodexSandboxUsers:(I)(OI)(CI)(RX)` (read & execute only). No ACLs were modified and no forbidden Git commands were executed.

---

## D. Change Preservation

All `109` non-target entries (`112` baseline entries minus the `3` recovery targets) were audited and preserved untouched across the 6 required categories (`0` reverted, `0` deleted, `0` overwritten):

1. **Category 1 — Security and OAuth Improvements (`24` entries: `17 M `, `7 ??`):**
   - Preserved `.github/workflows/deploy-develop.yml`, `docker-compose.develop.yml`, `Dockerfile.develop`, `public/sw.js`, `src/middleware.ts` (preserves both `1d358722` `/auth/confirm` bypass and M1–M3 fail-closed DEVELOP Supabase check + public landing bypass), `src/app/api/auth/{callback,logout}/route.ts`, `callback/route.test.ts`, `src/app/api/certificates/verify/[hash]/route.ts`, `src/app/api/notion/sync/route.ts`, `src/components/auth/{GoogleAuthButton,LoginForm,RegisterForm}.tsx`, `ForgotPasswordClient.tsx`, `src/lib/security/origin-resolver.ts`, `src/lib/supabase/{admin,client,server}.ts`, `env-validation.{mjs,d.ts,test.ts}`, `src/lib/auth/oauth-redirect.{ts,test.ts}`, and `src/lib/asset-cache-policy.test.ts`.
2. **Category 2 — Performance Improvements (`54` entries: `23 M `, `1  M`, `30 ??`):**
   - Preserved `FullIntlLayout.tsx` + `5` staged and `23` untracked route-scoped `layout.tsx` files, `namespaces.ts`, `session-hint.ts`, `auth/register-success/page.tsx` & `unsubscribe/page.tsx` (`<Suspense>`), `src/app/[locale]/page.tsx`, `BlobCard.tsx`, `ParchmentWrapper.tsx`, `Section2Curved.tsx`, `Section3Curved.tsx`, `Section4To5BeigeExtension.tsx`, `Footer.tsx`, `Navbar.tsx`, `Blog/{BlogCard,BlogSection,BlogThumbnail}.tsx`, `Reviews.module.css`, `Section4Why.tsx`, `CollaboratorsGrid.tsx`, `Newsletter.tsx`, `collaborators.json`, `imageManifest.json`, `src/instrumentation.ts` (` M` dynamic `await import('dns')`), `src/app/api/newsletter/status/route.{ts,test.ts}`, and `src/lib/homepage-perf-regressions.test.ts`.
3. **Category 3 — Product Features (`12` entries: `1 MM`, `9  M`, `2 ??`):**
   - Preserved `courses/page.tsx` (`MM`: `<Suspense>` + `IniciacionJ80_v6.webp` in index; `bautismo-windsurf` `45 €` + `windsurf-iniciacion-perfeccionamiento` `150 €` on disk), `courses/[slug]/page.tsx` (` M`), `servicios/material/page.tsx` (` M`, `/images/about-own-pontoon.jpg`), all `7` modified files under `src/components/sections/GuardaMaterial/` (`GuardaMaterial.module.css`, `index.tsx`, `ClosingCTA.tsx`, `HeroSection.tsx`, `MaterialCarousel.tsx`, `PricingCard.tsx`, `ValueProps.tsx`), and both untracked test files (`GuardaMaterial.test.tsx`, `GuardaMaterial.regressions.test.tsx`).
4. **Category 4 — Translation Changes (`4` entries: `1 MM`, `3  M`):**
   - Preserved `messages/es.json` (`MM`: `que_es_la_vela` + `team_*` in index; expanded `guarda_material` on disk) and `messages/{en,eu,fr}.json` (` M`).
5. **Category 5 — Documentation and Reports (`13` entries: `13 ??`):**
   - Preserved `9` root `PHASE_10_*.md` files and `4` app reports (`FINAL_DEVELOP_READINESS_AUDIT.md`, `FINAL_OPERATIONAL_READINESS_REPORT.md`, `FINAL_SECURITY_PERFORMANCE_CLOSURE.md`, `FORENSIC_GIT_CONFLICT_INVESTIGATION.md`).
6. **Category 6 — Unrelated or Uncertain / Pre-Existing (`2` entries: `2 ??`):**
   - Left untouched `apps/getxobelaeskola-web/docker-compose.yml` (`1,520` B) and `apps/getxobelaeskola-web/docker-compose.staging.yml` (`857` B). *(Committed root artifacts from `1d358722` remain untouched in `HEAD`.)*

---

## E. Security Validation

10-point Gate 2 matrix verified against source, dynamic Node ESM execution of `next.config.mjs`, and `105/105` passing Vitest security tests:

| # | Security Invariant | Status | Verified Evidence |
|---|---|---|---|
| 1 | No production Supabase fallback in `next.config.mjs` | **PASS** *(disk)* / **BLOCKED** *(index `UU`)* | `0` occurrences of `xbledhifomblirxurtyv` and `0` hardcoded JWT fallbacks in `apps/getxobelaeskola-web/next.config.mjs`; `resolveNextPublicSupabaseEnv` enforced. *(Note: in `src/`, `xbledhifomblirxurtyv` appears only in `FORBIDDEN_PROD_SUPABASE_REF`, tests, and pre-existing public image URL `blog.data.ts:72`.)* |
| 2 | DEVELOP Supabase URL validation remains enforced | **PASS** | `next.config.mjs` calls `resolveNextPublicSupabaseEnv(env, { isBuildPhase })`; `middleware.ts`, `client.ts`, `server.ts`, and `admin.ts` enforce `assertValidDevelopSupabaseEnv` (or inline ref checks in `admin.ts`) for `isDevelopTarget(...) && !isTestEnv`. |
| 3 | Supabase JWT project references must match | **PASS** | `env-validation.mjs` (`validateDevelopSupabaseEnv`) decodes anon & service-role JWTs and rejects missing `ref`, `xbledhifomblirxurtyv`, or `jwtRef !== urlRef`; verified via `env-validation.test.ts` and dynamic ESM import of `next.config.mjs`. |
| 4 | OAuth origin isolation remains enforced | **PASS** | `next.config.mjs` calls `assertValidDevelopAppUrl(env, { requireHttps: true })`; `origin-resolver.ts` fails closed in DEVELOP (`getPublicOrigin`); `oauth-redirect.ts` (`resolveClientAppUrl`, `buildAuthCallbackUrl`) wired in `GoogleAuthButton.tsx`, `RegisterForm.tsx`, and `ForgotPasswordClient.tsx`. |
| 5 | OAuth callback fails closed | **PASS** *(with `auth/confirm` note)* | `/api/auth/callback/route.ts` and `/api/auth/logout/route.ts` catch `getPublicOrigin(request)` errors and return `500` JSON + `Cache-Control: no-store` (`route.test.ts`). Note: `src/app/auth/confirm/route.ts` line 22 calls `getPublicOrigin(request)` without `try/catch` (throws on invalid DEVELOP origin, still failing closed; out-of-scope file left untouched). |
| 6 | Missing DEVELOP configuration causes a safe failure | **PASS** | Empty/missing `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or `NEXT_PUBLIC_APP_URL` throws `[DEVELOP SUPABASE ISOLATION]` / `[DEVELOP OAUTH ISOLATION]` without leaking secret values; `Dockerfile.develop`, `docker-compose.develop.yml`, and `.github/workflows/deploy-develop.yml` enforce pre-flight checks. |
| 7 | Production origins are rejected in DEVELOP | **PASS** | `env-validation.mjs` (`FORBIDDEN_PROD_APP_HOSTS`, `isProductionAppHost` stripping trailing dots and rejecting `*.getxobelaeskola.com`) and `oauth-redirect.ts` reject `getxobelaeskola.com`, `www.getxobelaeskola.com`, `getxobelaeskola.cloud`, `www.getxobelaeskola.cloud` (verified in `env-validation.test.ts`, `oauth-redirect.test.ts`, and dynamic ESM import across 8 inputs). |
| 8 | Asset cache policies remain correct | **PASS** *(disk)* / **BLOCKED** *(index `UU`)* | `ASSET_CACHE_POLICIES` & `buildAssetHeaders` apply `MUTABLE_MEDIA_BOUNDED` (`public, max-age=604800, stale-while-revalidate=86400`) on `/images/:path*`, `/images/_r/:path*`, `/videos/:path*`, and `SERVICE_WORKER` (`public, max-age=0, must-revalidate`) on `/sw.js`, with `0` `immutable` on mutable media (`asset-cache-policy.test.ts` + dynamic ESM check). |
| 9 | `.com` image remote patterns are present | **PASS** *(disk)* / **BLOCKED** *(index `UU`)* | `next.config.mjs` lines 80–81 include `{ protocol: 'https', hostname: 'getxobelaeskola.com' }` and `{ protocol: 'https', hostname: 'www.getxobelaeskola.com' }` in the `8` `images.remotePatterns` alongside `.cloud`. |
| 10 | `.com` CSP `frame-ancestors` entries are present | **PASS** *(disk)* / **BLOCKED** *(index `UU`)* | `next.config.mjs` line 47 includes `https://getxobelaeskola.com https://www.getxobelaeskola.com https://*.getxobelaeskola.com` alongside `.cloud` in CSP `frame-ancestors`. |

---

## F. Test Results

All commands executed in `C:\Users\User\Desktop\agenc-ia\apps\getxobelaeskola-web`:

| Check / Suite | Result | Exit Code | Counts / Duration | Details |
|---|---|---|---|---|
| **Focused Security & Regression Suites (6 files)** | **PASS** | `0` | `6/6` files, `105/105` tests (`7.28s`) | `env-validation.test.ts`, `oauth-redirect.test.ts`, `asset-cache-policy.test.ts`, `callback/route.test.ts`, `api-headers.test.ts`, `newsletter/status/route.test.ts` — all `105` passed. |
| **Homepage Performance Regression Suite** | **FAIL** *(pre-existing media only)* | `1` | `0/1` files, `2/4` tests passed (`4.44s`) | `2/2` non-media tests **PASS** (`Section2Curved`/`Section3Curved` `es/eu/en/fr` i18n keys; `logout` `Secure` cookie behind HTTPS proxy). `2` pre-existing failures: missing `15` `images/_r/*-400.webp` + `2` `sea-video-s{2,3}-poster.webp`, and `sea-video-s2.mp4` size (`48,369,937` B > `4,404,019.2` B). |
| **`GuardaMaterial` Combined / Individual Suites** | **PARTIAL** *(pre-existing)* | `1` (combined) | Combined: `1/2` files, `19/21` passed (`7.89s`) | `GuardaMaterial.test.tsx`: **PASS** (`9/9`, exit `0`, `8.03s`). `GuardaMaterial.regressions.test.tsx`: **FAIL** (`10/12`, exit `1`, `6.95s`) on 2 pre-existing CSS/WCAG checks (`--font-display` cyclic fallback; `.materialCardBtn:focus-visible` `#7dd3fc` on `#ffffff` contrast `1.67:1 < 3.0:1`). |
| **TypeScript (`npx tsc --noEmit --incremental false`)** | **FAIL** *(pre-existing test files only)* | `2` | `6` errors | All `6` errors are in untracked `GuardaMaterial.test.tsx` (3) and `GuardaMaterial.regressions.test.tsx` (3) (`TS2339` on `never`, `TS1501` regex flag). **`0` errors** in `.next/types`, `next.config.mjs`, `Section1Hero.tsx`, `layout.tsx`, `middleware.ts`, `auth/confirm/route.ts`, or product code. |
| **ESLint (`npm run lint`)** | **BLOCKED** | `1` | N/A | `EPERM: operation not permitted` writing `.next\cache\eslint\.cache_knwk5b` due to `.next` `(RX)` ACL. |
| **ESLint (`npx eslint --no-cache` on 5 target/security files)** | **PASS** | `0` | `0` errors, `7` warnings | `next.config.mjs` (1 warning), `layout.tsx` (1 warning), `Section1Hero.tsx` (4 warnings), `middleware.ts` (1 warning), `auth/confirm/route.ts` (0 warnings). |
| **Clean Production-Mode Build (`SPEC.md` §9.3)** | **BLOCKED** | N/A | N/A | Blocked by `.next` `(RX)` ACL + absence of local isolated DEVELOP Supabase credentials. |
| **Git Conflict Marker Scan** | **PASS** | `0` | `1,196` files scanned | `0` conflict markers (`<<<<<<<`, `>>>>>>>`, standalone `=======`, or strict regex) across `next.config.mjs`, `Section1Hero.tsx`, `layout.tsx`, and `src/**/*`. |

---

## G. Remaining Blockers

1. **Git Index Staging Blocked by `.git` `(RX)` ACL (Workstream E):**
   - `C:\Users\User\Desktop\agenc-ia\.git` and `.git\index` grant `CodexSandboxUsers:(RX)` only.
   - **Operator command required outside sandbox:**
     ```powershell
     git -C C:\Users\User\Desktop\agenc-ia add -- apps/getxobelaeskola-web/next.config.mjs apps/getxobelaeskola-web/src/components/sections/Section1Hero.tsx apps/getxobelaeskola-web/src/app/[locale]/layout.tsx
     git -C C:\Users\User\Desktop\agenc-ia ls-files -u
     ```
     (`ls-files -u` must return `0` lines before any commit.)
2. **`npm run lint` and Clean DEVELOP `next build` Blocked by `.next` `(RX)` ACL & Missing Local Isolated Credentials:**
   - `.next` and `.next\types` carry `CodexSandboxUsers:(RX)`.
   - Only production `.env.local` exists locally (untouched); no isolated non-production `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` exist in the sandbox environment.
3. **Pre-Existing Out-of-Scope Test / TypeScript Failures (Preserved in Workstream D):**
   - `GuardaMaterial.test.tsx` & `GuardaMaterial.regressions.test.tsx`: `6` TypeScript errors (`TS2339` / `TS1501`) and `2` CSS/WCAG test failures (`--font-display` cyclic var, `.materialCardBtn:focus-visible` contrast `1.67:1`).
   - `homepage-perf-regressions.test.ts`: `2` pre-existing media failures (`15` missing `images/_r/*-400.webp` + `2` poster WebPs; `sea-video-s2.mp4` `48.37 MB` > `4.2 MB` budget).
4. **External Operator / Infrastructure Checks (Out of Local Scope):**
   - Confirm isolated DEVELOP Supabase project credentials and VPS `../.env.develop` values, Google Cloud Console OAuth redirect URIs for `develop.controlmanager.cloud`, and DEVELOP Supabase Auth redirect allowlist before CI/VPS deployment.

---

## H. Deployment Recommendation

**NOT READY FOR DEPLOYMENT YET.**  
The working tree is **ready for the next operator verification phase** (in a writable non-sandbox shell) once the operator completes:
1. Workstream E `git add` on the three repaired files and verifies `git ls-files -u` is empty (`0` unmerged entries) before committing or separating feature/translation/doc changes as desired.
2. Writable `npm run lint` and an isolated DEVELOP `NODE_ENV=production` `next build` / `Dockerfile.develop` build using real non-production DEVELOP credentials (`NEXT_PUBLIC_APP_ENV=develop`, `NEXT_PUBLIC_APP_URL=https://develop.controlmanager.cloud`).
3. Triage of the preserved pre-existing `GuardaMaterial` (`tsc` + WCAG/CSS) and `homepage-perf-regressions` media failures.
4. External verification of VPS `../.env.develop`, Google OAuth Console, and DEVELOP Supabase Dashboard settings.

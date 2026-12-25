# Supply Chain Security Report — `agenc-ia`

**Date:** 2026-12-19  
**Scope:** Root monorepo (`c:\Users\User\Desktop\agenc-ia`), `apps/getxobelaeskola-web`, and `orchestration/*`  
**Environment:** Node.js `v24.19.0`, npm `11.17.0`

---

## 1. Executive Summary

| Check | Status | Key Finding |
| :--- | :--- | :--- |
| **Root Lockfile Integrity (`package-lock.json`)** | **CRITICAL** | **2,238 of 2,374 packages (94.27%)** are missing both `integrity` (SHA-512) and `resolved` URLs. |
| **App Lockfile (`apps/getxobelaeskola-web`)** | **INFO** | No standalone `package-lock.json`; managed as a workspace under the root `package-lock.json`. |
| **Orchestration Lockfiles (`orchestration/*`)** | **PASS** | All 3 lockfiles (`orchestration`, `dashboard`, `orchestrator-api`) have **0** missing `integrity` or `resolved` fields. |
| **Reproducible Install (`npm ci --dry-run`)** | **PASS (with warnings)** | `npm ci --dry-run` succeeded (`up to date in 14s`), but flagged **10 packages** with unapproved install/postinstall scripts. |
| **Vulnerability Scan (`npm audit`)** | **BLOCKED (Sandbox)** | `npm audit --omit=dev --json` returned `403 Forbidden` due to sandbox network restrictions to `registry.npmjs.org`. |
| **SBOM Generation (`npm sbom`)** | **PASS** | Generated CycloneDX SBOM at `sbom.cdx.json` (3,537,954 bytes). |

---

## 2. Lockfile Integrity Analysis

All non-`node_modules` `package-lock.json` files (excluding `backups/antigravity_backup/`) were audited for `lockfileVersion`, missing `integrity` hashes, missing `resolved` URLs, non-HTTPS `resolved` URLs, and workspace/symlink entries:

| Lockfile | Version | Total Packages | Missing `integrity` | Missing `resolved` | Non-HTTPS `resolved` | Links |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `package-lock.json` (root) | 3 | 2,374 | **2,238** | **2,238** | 0 | 3 |
| `orchestration/package-lock.json` | 3 | 772 | 0 | 0 | 0 | 0 |
| `orchestration/dashboard/package-lock.json` | 3 | 444 | 0 | 0 | 0 | 0 |
| `orchestration/orchestrator-api/package-lock.json` | 3 | 137 | 0 | 0 | 0 | 0 |
| `apps/getxobelaeskola-web/package-lock.json` | — | — | — | — | — | — |

### Root `package-lock.json` Findings
- **2,238 packages** lack `integrity` and `resolved` metadata, including workspace packages (`apps/getxobelaeskola-web`, `apps/inmobiliaria-demo`) and their nested `node_modules` entries (e.g., `apps/inmobiliaria-demo/node_modules/@eslint/eslintrc`, `@next/env`, `@next/swc-win32-x64-msvc`, `@types/react`).
- **Risk:** Without `integrity` hashes, `npm` cannot cryptographically verify that downloaded tarballs match what was originally resolved, exposing builds to tarball tampering or registry/CDN compromise.
- **Remediation:** Regenerate the root lockfile cleanly from a fresh state:
  ```powershell
  Remove-Item package-lock.json
  npm install --package-lock-only
  ```
  Then re-verify that `missingIntegrity === 0` for all non-workspace packages.

---

## 3. Reproducible Installation & Install Scripts (`npm ci --dry-run`)

Running `npm ci --dry-run` in `c:\Users\User\Desktop\agenc-ia` completed with exit code `0` (`up to date in 14s`), confirming the lockfile is in sync with `package.json`.

However, npm `11.17.0` flagged **10 packages** with install/postinstall scripts not yet covered by `allowScripts`:
- `sharp@0.32.6` (`install: node-gyp rebuild`)
- `@firebase/util@1.13.0` (`postinstall: node ./postinstall.js`)
- `@parcel/watcher@2.5.6` (`install: node-gyp rebuild`)
- `@swc/core@1.15.13` (`postinstall: node postinstall.js`)
- `core-js@3.48.0` (`postinstall: node -e "try{require('./postinstall')}catch(e){}"`)
- `esbuild@0.27.3` (`postinstall: node install.js`)
- `protobufjs@7.5.4` (`postinstall: node scripts/postinstall`)
- `puppeteer@24.37.5` (`postinstall: node install.mjs`)
- `sharp@0.34.5` (`install: node install/check.js || npm run build`)
- `unrs-resolver@1.11.1` (`postinstall: napi-postinstall unrs-resolver 1.11.1 check`)

**Recommendation:** Use `npm ci --ignore-scripts` in CI/CD pipelines by default, or explicitly review and approve only required native build scripts via `npm approve-scripts`.

---

## 4. Software Bill of Materials (SBOM)

A CycloneDX v1.5+ SBOM was generated using npm's built-in SBOM generator:
- **Command:** `npm sbom --sbom-format cyclonedx > sbom.cdx.json`
- **Output File:** `c:\Users\User\Desktop\agenc-ia\sbom.cdx.json`
- **Size:** 3,537,954 bytes (~3.37 MB)

---

## 5. Dependency Scanning & Supply-Chain Recommendations

1. **Run `npm audit` in CI / Unsandboxed Environment:**
   ```powershell
   npm audit --audit-level=high
   ```
   *(Blocked in the current sandbox with `403 Forbidden` to `registry.npmjs.org`.)*
2. **Enforce Lockfile Integrity in CI:**
   Add a pre-build check that fails if any non-workspace package in `package-lock.json` is missing `integrity` or `resolved`, or uses non-HTTPS URLs.
3. **Disable Arbitrary Lifecycle Scripts:**
   Run `npm ci --ignore-scripts` in automated builds and explicitly allowlist only vetted native addons (`sharp`, `esbuild`, `@swc/core`).
4. **Automate SBOM & Vulnerability Scanning:**
   Upload `sbom.cdx.json` to Dependency-Track, GitHub Dependency Graph, or Trivy/Grype (`trivy sbom sbom.cdx.json`) on every release.

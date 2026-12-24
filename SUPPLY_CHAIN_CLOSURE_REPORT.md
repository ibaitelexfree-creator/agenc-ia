# SUPPLY CHAIN CLOSURE REPORT — MISSION 10.1

## 1. Lockfile & Dependency Alignment
- **Root `package-lock.json` (`lockfileVersion: 3`):** Preserved without modification.
- **Direct Dependencies:** All `dependencies` and `devDependencies` in root `package.json` are present in `package-lock.json` (`missingFromRootNodeModules: []`).
- **Workspace:** `apps/getxobelaeskola-web/package-lock.json` does not exist; root `package-lock.json` governs all workspaces.

## 2. Missing `integrity` and `resolved` Metadata
- **Total non-root entries:** `2,374`
- **Missing `integrity`:** `2,241`
- **Missing `resolved`:** `2,238`
- **Missing both:** `2,238` (**`94.27%`**)
- **Root Cause:** `npm install` regenerated `package-lock.json` against an already-populated `node_modules` tree without re-fetching from the registry.
- **Reproducibility:** `npm ci --dry-run` exited `0` (`up to date in 11s`).

## 3. Duplicate Dependency Trees
- `172` packages have multiple versions in `package-lock.json` (e.g., `lru-cache`, `semver`, `commander`, `@capacitor/cli` `5.7.8`/`8.1.0`, `sharp` `0.32.6`/`0.34.5`).

## 4. Pending Install Scripts (10 Packages)
`npm ci --dry-run` flagged 10 packages with install scripts not covered by `allowScripts` (`fsevents@2.3.3` skipped on Windows):
`sharp@0.32.6`, `@firebase/util@1.13.0`, `@parcel/watcher@2.5.6`, `@swc/core@1.15.13`, `core-js@3.48.0`, `esbuild@0.27.3`, `protobufjs@7.5.4`, `puppeteer@24.37.5`, `sharp@0.34.5`, `unrs-resolver@1.11.1`.
None were blindly approved.

## 5. SBOM & `npm audit`
- **SBOM:** `sbom.cdx.json` exists (`3,537,954` bytes, UTF-16LE BOM). `npm sbom --sbom-format cyclonedx` succeeds (CycloneDX `1.5`).
- **`npm audit --json`:** **BLOCKED** — HTTP `403 Forbidden` (`POST https://registry.npmjs.org/-/npm/v1/security/advisories/bulk` blocked by sandbox network policy).

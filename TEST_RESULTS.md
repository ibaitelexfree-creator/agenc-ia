# TEST RESULTS — MISSION 10.1

| Check | Result | Notes |
| :--- | :--- | :--- |
| `git fsck --full` | **FAIL** | Corrupted pack `pack-9fb8ac5839be5daf4017a2f80c37c9aa9086e401.pack` & objects `d8bdefdc...`, `af64e496...` |
| `git ls-remote origin` / Fresh Clone | **BLOCKED** | HTTP 403 (`github.com` blocked by sandbox network policy) |
| `git status` | **PASS** | `develop` at `38e6689916d4e4e5c49f27ada5dfe09f28add813`, dirty working tree |
| `npm ci --dry-run` (root) | **PASS** | Exit 0 (`up to date in 11s`), 10 pending install scripts noted |
| `npm audit --json` | **BLOCKED** | HTTP 403 (`registry.npmjs.org` advisories endpoint blocked by sandbox) |
| `npm sbom --sbom-format cyclonedx` | **PASS** | CycloneDX 1.5 generated |
| `node scripts/secret-scan.mjs` | **PASS** | 4,545 tracked files checked, 0 findings |
| Workflow YAML (`yaml.safe_load`) | **PASS** | 10/10 workflows valid (including `deploy-develop.yml` post-edit) |
| `vitest` (`oauth-redirect.test.ts`) | **PASS** | 19/19 tests passed |
| `vitest` (`env-validation.test.ts`) | **PARTIAL** | 24/25 passed (1 unrelated failure in `notion/sync/route.ts`) |
| `node --check env-validation.mjs` | **PASS** | Exit 0 |
| `tsc --noEmit --skipLibCheck` (auth libs) | **PASS** | Exit 0 |

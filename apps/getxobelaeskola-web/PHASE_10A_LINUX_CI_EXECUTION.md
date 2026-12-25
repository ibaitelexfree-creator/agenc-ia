# PHASE 10A — LINUX CI EXECUTION

- **Workflow:** `.github/workflows/linux-ci-recovered.yml` (`ubuntu-latest`, Node 20, `npm ci`, Playwright, secret scanner, `tsc`, `lint`, `vitest`, `build`, `test:e2e`).
- **Local Validation:** **PASS** (syntax, least-privilege `contents: read`, pinned actions, `apps/getxobelaeskola-web` working directory).
- **Remote Execution:** **BLOCKED — OPERATOR ACTION REQUIRED** (invalid `gh` keyring token and `x509` TLS certificate error).

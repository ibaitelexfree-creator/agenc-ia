# PHASE 11A — REMOTE LINUX CI AUDIT

- **Workflow:** `.github/workflows/linux-ci-recovered.yml` (`ubuntu-latest`, Node 20, `npm ci`, Playwright Chromium, `node scripts/secret-scan.mjs`, `tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`).
- **Permissions:** `contents: read` (least-privilege). No deployment steps.
- **Native Dependencies:** `@parcel/watcher-linux-x64-musl` is not referenced in `package.json` or `apps/getxobelaeskola-web/package.json`.
- **Verdict:** **BLOCKED** (local workflow configuration is valid, but remote execution on GitHub Actions is blocked on `gh` auth + Windows TLS trust).

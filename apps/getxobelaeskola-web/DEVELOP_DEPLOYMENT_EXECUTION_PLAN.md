# DEVELOP DEPLOYMENT EXECUTION PLAN

**Date:** 2026-12-23
**Target Environment:** DEVELOP ONLY (`origin/develop`)
**Authorization Status:** PENDING OPERATOR AUTHORIZATION

## 1. Pre-Commit Verification Commands
```powershell
npx vitest run src/components/home-prototypes/LazySeaVideo.test.tsx
npx tsc --noEmit --incremental false
npx eslint src --no-cache
```

## 2. Proposed Local Commit (Docs Only — Preserves Pre-Existing User Changes)
```powershell
git add MASTER_HANDOVER.md PERFORMANCE_REMAINING_WORK_AND_HOURS.md DEVELOP_RELEASE_READINESS_REPORT.md DEVELOP_RELEASE_FILE_INVENTORY.md DEVELOP_DEPLOYMENT_EXECUTION_PLAN.md DEVELOP_LIGHTHOUSE_VALIDATION_PLAN.md DEVELOP_API_PROFILING_PLAN.md DEVELOP_RELEASE_MASTER_HANDOVER.md
git commit -m "docs(perf): add performance recovery, validation, and DEVELOP release plans"
```

## 3. Proposed Remote Push
```powershell
git push origin develop
```
- **Expected Upstream:** `origin/develop`

## 4. DEVELOP Deployment & Smoke Tests
1. Trigger the `deploy-develop.yml` workflow (or VPS develop deploy) after `git push origin develop`.
2. Smoke-test `/es`, `/es/rental`, and `/es/academy` for HTTP `200` and zero console errors.
3. **Rollback:** `git revert <commit-sha>` (or redeploy previous `ec62ecd2` image) if any issue occurs.
4. **Production:** Explicitly **out of scope** and **not authorized**.

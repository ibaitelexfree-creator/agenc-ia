# DEVELOP RELEASE FILE INVENTORY

**Date:** 2026-12-23
**Branch:** `develop`

| File path | Git status | Origin | Purpose | Release relevance | Risk | Recommendation |
|---|---|---|---|---|---|---|
| `MASTER_HANDOVER.md` | Untracked | Mission 03 | Consolidated performance handover | Required | Low | **Include** |
| `PERFORMANCE_REMAINING_WORK_AND_HOURS.md` | Untracked | Mission 03 | Remaining tasks & 4.25 h estimate | Required | Low | **Include** |
| `DEVELOP_RELEASE_MASTER_HANDOVER.md` | Untracked | Mission 04 | Controlled DEVELOP release handover | Required | Low | **Include** |
| `DEVELOP_RELEASE_READINESS_REPORT.md` | Untracked | Mission 04 | Release readiness verdict | Required | Low | **Include** |
| `DEVELOP_DEPLOYMENT_EXECUTION_PLAN.md` | Untracked | Mission 04 | Exact commit/push/deploy/rollback plan | Required | Low | **Include** |
| `DEVELOP_LIGHTHOUSE_VALIDATION_PLAN.md` | Untracked | Mission 04 | Live DEVELOP Lighthouse test plan | Required | Low | **Include** |
| `DEVELOP_API_PROFILING_PLAN.md` | Untracked | Mission 04 | Live DEVELOP API p50/p95 plan | Required | Low | **Include** |
| `DEVELOP_RELEASE_FILE_INVENTORY.md` | Untracked | Mission 04 | Release file inventory | Optional | Low | **Include** |
| Pre-existing modified files (`src/`, `scripts/`, etc.) | Modified | Pre-existing | User's prior work | Excluded | High | **Preserve (do not stage)** |
| `perf_inventory.mjs` & `webp_poc/` | External (`scratch/`) | Mission 02/04 | Local audit & WebP POC | Excluded | None | **Exclude** |

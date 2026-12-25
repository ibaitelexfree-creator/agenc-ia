# PHASE 10D-1 — INTEGRATION VALIDATION PLAN

**Date:** 2026-12-20  

---

After executing `git merge origin/develop`, run sequentially:
1. `npx vitest run` (expect 103/103 files, 637/637 tests).
2. `npx tsc --noEmit --incremental false` (expect 0 errors).
3. `npm run lint` (expect 0 errors).
4. `npm run build` (expect exit code 0).
5. Verify `BlobCard` lazy-loading, WebP `_r/*-400.webp` assets, and `Section4Why` / `Section4TopWaveBorder` rendering.

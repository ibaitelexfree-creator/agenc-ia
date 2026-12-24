# PHASE 7 BUILD VALIDATION
1. **`npm run build` (`BypassSandbox: true`, sequential):** **PASS** (exit code **0**, 767/767 static pages generated).
2. **`npx tsc --noEmit --incremental false` (sequential):** **PASS** (exit code **0**).
3. **`npx vitest run src/components/blobs/BlobCard.test.tsx`:** **PASS (4/4)**.
4. **`npx vitest run src/lib/homepage-perf-regressions.test.ts`:** `3 passed | 1 failed (4)` (1 pre-existing unrelated failure for 15 missing `images/_r/` collaborator WebPs).

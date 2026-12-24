# PHASE 8 REGRESSION VALIDATION
- `npm run build` (`BypassSandbox: true`, sequential): **PASS** (exit code 0, 767/767 pages)
- `npx tsc --noEmit --incremental false`: **PASS** (exit code 0)
- `npx vitest run src/components/blobs/BlobCard.test.tsx`: **PASS** (4/4)
- `npx vitest run src/lib/homepage-perf-regressions.test.ts`: **3/4 PASS** (1 pre-existing failure for 15 missing `images/_r/` WebPs)

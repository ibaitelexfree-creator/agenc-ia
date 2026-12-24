# PHASE 7.1 VALIDATION MATRIX

| Validation | Command | Result | Exit Code | Evidence |
|---|---|---|---|---|
| Production build | `npm run build` | PASS | 0 | 767/767 pages, Middleware 91.4 kB |
| TypeScript | `npx tsc --noEmit --incremental false` | PASS | 0 | 0 TypeScript errors |
| UnitReaderMain | `Get-ChildItem -Path src -Filter "*UnitReader*" -Recurse` | NOT TESTED | — | No dedicated test file; `'use client';` intact |
| BlobCard | `npx vitest run src/components/blobs/BlobCard.test.tsx` | PASS | 0 | 4/4 tests passed (`6.52s`) |
| Homepage performance | `npx vitest run src/lib/homepage-perf-regressions.test.ts` | FAIL | 1 | FAIL — MISSING ASSETS (15 missing `public/images/_r/` WebPs; 3/4 passed) |
| Git integrity | `git diff --check` | PASS | 0 | 0 whitespace/conflict errors |

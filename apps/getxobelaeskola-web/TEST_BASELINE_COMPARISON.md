# TEST_BASELINE_COMPARISON.md — Mission 14.1

| Check | Mission 14 | Mission 14.1 | Delta |
|---|---|---|---|
| TypeScript (`tsc --noEmit`) | PASS (0 errors) | PASS (0 errors) | Unchanged |
| ESLint (`eslint src --no-cache`) | FAIL (13 errors) | **PASS (0 errors)** | **-13 errors** |
| Public Routes (`src/app/[locale]/`) | FAIL (2 missing) | **PASS (12/12 present)** | **+2 routes** |
| Vitest (`npm test`) | 586/607 passed (21 failed) | 586/607 passed (21 failed, classified) | Root causes classified |
| Production Build (`npm run build`) | FAIL (`EPERM` / `1073807364`) | **BLOCKED** (timed out >180s) | Still blocked |
| Browser & Accessibility | BLOCKED | **BLOCKED** | Still blocked |

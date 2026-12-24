# PHASE 5 BUILD DIAGNOSIS
**Project:** Getxo Bela Eskola (`apps/getxobelaeskola-web`)  
**Branch:** `develop` | **Commit:** `38e6689916d4e4e5c49f27ada5dfe09f28add813`

## 1. Root Cause of Previous Build Stall
- **Finding (`CONFIRMED`):** Running `npm run build` inside the Windows sandbox stalled indefinitely right after `instrumentationHook` (before `Creating an optimized production build ...`) due to sandbox filesystem/worker restrictions.
- **Verification:** Running `npm run build` outside the sandbox (`BypassSandbox: true`) immediately progressed past `instrumentationHook` and completed compilation in **~105 seconds** (exit code 1).

## 2. Actual Build Output (Exit Code 1)
`next build` failed during webpack compilation on a pre-existing Server/Client Component boundary error:
- **File:** `src/app/[locale]/academy/unit/[id]/UnitReaderMain.tsx`
- **Error:** Uses `useEffect`, `useState`, and `useRouter` without `'use client'` at the top of the file (imported by `src/app/[locale]/academy/unit/[id]/page.tsx`).

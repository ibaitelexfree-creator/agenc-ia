# PHASE 7 BUILD ROOT CAUSE
- **Symptom in Phase 6:** `ENOENT: no such file or directory, open '.next/server/pages-manifest.json'` during `Collecting page data`.
- **Investigation:**
  - `.next/server/pages-manifest.json` exists (`True`).
  - `src/pages` does not exist (`False`, pure App Router).
  - No active `node` processes were holding locks.
- **Root Cause:** Running `npx tsc --noEmit --incremental false` concurrently with `npm run build` (which reads/writes `.next/types/` and `.next/server/`).
- **Verification:** Running `npm run build` strictly sequentially with no concurrent `tsc` or `node` processes completed with **exit code 0**.

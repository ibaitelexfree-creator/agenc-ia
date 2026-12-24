# MISSION 13.3 — VITEST REMEDIATION (AGENT B)

- **Repository:** `C:\Users\User\Desktop\agenc-ia-recovered` (`integration/mission-12-recovery`, HEAD `799739e1a0dba8763a7236a11613b52edc54f93d`)
- **Suite Result:** 90 files (85 passed, 5 failed), 525 tests (507 passed, 18 failed).
- **Note:** `agenc-ia-recovered` is read-only from this sandbox; below are the exact captured assertions and root causes for operator-side remediation:

1. `src/lib/euskalmet.test.ts` (1 failed):
   - **Assertion:** `expect(() => generateEuskalmetToken()).toThrow('EUSKALMET_PRIVATE_KEY...')` — Received `undefined`.
   - **Root Cause:** `generateEuskalmetToken()` returns `undefined` instead of throwing when `EUSKALMET_PRIVATE_KEY` is missing.
2. `src/lib/api.test.ts` (7 failed):
   - **Assertion:** Expected `'https://api.my-app.com'` / `'https://getxobelaeskola.cloud'` / `'https://api.test.com'`, received `'https://my-app.com'`.
   - **Root Cause:** `getApiBaseUrl()` in production browser context prioritizes `window.location.origin` over `NEXT_PUBLIC_APP_URL` / fallback.
3. `src/lib/utils/validators.test.ts` (5 failed):
   - **Assertion:** Passport `'A1234567'` expected `isValid: true`, plus older Spanish error strings (`'DNI inválido.'`, `'NIE inválido.'`, `'Documento no reconocido.'`).
   - **Root Cause:** Production `validateIdentityDocument` enforces 9-char Spanish passport & detailed Spanish messages; test expectations are stale.
4. `src/components/layout/Navbar.test.tsx` (2 failed):
   - **Assertion:** `Unable to find an element with the text: GETXO` and login link check.
   - **Root Cause:** `Navbar.tsx` UI markup/text changed without updating `Navbar.test.tsx`.
5. `src/lib/geospatial/water-check.test.ts` (3 failed):
   - **Assertion:** `expect(isPointInWater(5, 5)).toBe(true)` — Received `false`; stdout: `Spatial index initialized with 0 water polygons.`
   - **Root Cause:** Test GeoJSON fixture/mock not loaded into `water-check.ts` spatial index.

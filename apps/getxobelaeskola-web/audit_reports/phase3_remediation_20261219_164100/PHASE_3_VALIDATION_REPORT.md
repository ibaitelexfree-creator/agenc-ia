# PHASE 3 VALIDATION REPORT
- **Command:** `npx vitest run src/lib/homepage-perf-regressions.test.ts`
- **Result:** `3 passed | 1 failed (4)`
  - `PASS`: `ensures homepage MP4s in public/ are optimized (<= 4.2 MB each) with moov before mdat (faststart)`
  - `PASS`: `ensures Section2Curved and Section3Curved modal translation keys resolve safely across es/eu/en/fr without MISSING_MESSAGE`
  - `PASS`: `clears gbe_has_session with Secure flag when logout is called behind an HTTPS reverse proxy`
  - `FAIL` (pre-existing, out of scope): `ensures all imageManifest _r WebPs for footer/collaborators and video posters exist in public/` — `videos/sea-video-s2-poster.webp` and `videos/sea-video-s3-poster.webp` now **PASS**; 15 unrelated `images/_r/collaborators/*-400.webp` and `images/_r/logo-plan-recuperacion-400.webp` files remain missing.

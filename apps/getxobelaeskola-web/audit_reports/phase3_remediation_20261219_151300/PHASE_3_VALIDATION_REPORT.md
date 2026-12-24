# PHASE 3 VALIDATION REPORT
- **Command:** `npx vitest run src/lib/homepage-perf-regressions.test.ts`
- **Result:** `2 failed | 2 passed (4)`
  - `FAIL`: `ensures all imageManifest _r WebPs for footer/collaborators and video posters exist in public/` (17 missing items including `videos/sea-video-s2-poster.webp` and `videos/sea-video-s3-poster.webp`).
  - `FAIL`: `ensures homepage MP4s in public/ are optimized (<= 4.2 MB each) with moov before mdat (faststart)` (`sea-video-s2.mp4` is `48,369,937` bytes vs `4,404,019.2` limit).
  - `PASS`: `Section2Curved` / `Section3Curved` modal translation keys.
  - `PASS`: `gbe_has_session` Secure flag on logout.

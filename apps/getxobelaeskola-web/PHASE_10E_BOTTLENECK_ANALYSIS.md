# PHASE 10E — BOTTLENECK ANALYSIS

**Date:** 2026-12-20  

---

## Ranked Bottlenecks

1. **Eager below-the-fold video preloading on Homepage (`Section2Curved.tsx`, `Section3Curved.tsx`)**
   - **Impact:** 10/10 | **Confidence:** 10/10 | **Complexity:** 1/10 | **Regression Risk:** 1/10
   - **Details:** `sea-video-s2.mp4` (3.73 MB) and `sea-video-s3.mp4` (3.71 MB) had `preload="auto"`, forcing 7.44 MB of video transfer during initial `/es` load (85.6% of total page weight).
   - **Fix:** Set `preload="none"` while keeping `.webp` posters (`sea-video-s2-poster.webp`, `sea-video-s3-poster.webp`).

2. **Lighthouse CLI & Live DEVELOP Telemetry**
   - **Impact:** N/A (Measurement) | **Details:** `lighthouse` CLI is not installed locally; live DEVELOP/production measurements are deferred to Phase 10E/deployment.

# PHASE 8 NETWORK WATERFALL
- **Deployed Baseline:** Initial load triggers 8 video requests (`Fluffy_clouds`, `sea-video-s2.mp4`, `sea-video-s3.mp4`, 5x `*_optimized.webm`).
- **Local Optimized Build (Static/Unit Verified):** `sea-video-s2.mp4` & `sea-video-s3.mp4` compressed to `3.55 MB` / `3.54 MB` with `preload="none"`, `Fluffy_clouds` compressed to `313.3 KB`, and 5 `BlobCard` videos deferred via `IntersectionObserver`.

# PHASE 5 NETWORK WATERFALL
**Observed on `https://develop.controlmanager.cloud/en/` and `https://getxobelaeskola.com/en/` (deployed pre-Phase 3/4 builds):**

1. **All 8 homepage videos are requested on initial load before scrolling** on both deployed sites:
   - `Fluffy_clouds_drifting_across_sky_202606160528.mp4` (`1,385,828` bytes)
   - `sea-video-s2.mp4` (`48,369,937` bytes)
   - `sea-video-s3.mp4` (`43,131,328` bytes)
   - 5x `*_optimized.webm` BlobCard videos (`157 KB`–`352 KB` each)
2. **Explanation:** The deployed sites are running older builds prior to our local Phase 3 (video compression + posters) and Phase 4 (`BlobCard.tsx` deferred loading) changes.
3. **Note on `velero`:** `develop.controlmanager.cloud` loaded `velero_desktop_v2.avif?v=7` (`258,285` B) and `velero_desktop.webp?v=1` (`179,806` B).

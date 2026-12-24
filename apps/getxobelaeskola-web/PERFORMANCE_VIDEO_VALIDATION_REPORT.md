# PERFORMANCE VIDEO VALIDATION REPORT

**Date:** 2026-12-23
**Branch:** `develop`

## 1. Implementation Verified
- `LazySeaVideo.tsx` uses `IntersectionObserver` (`rootMargin: '250px'`, `threshold: 0.01`), `preload="none"`, `poster` `.webp` frames, and omits initial `src` and `autoPlay`.
- `LazySeaVideo.test.tsx`: **PASS** (2/2 tests, 52ms).

## 2. Network Behavior Verified
- On `/es` (`1280x800`), `sea-video-s3.mp4` (3.71 MB) did **not** download on initial load.
- `sea-video-s2.mp4` initiated a `206 Partial Content` range request (`383,627` bytes transferred) as `Section2Curved` approached the `250px` rootMargin.
- Below-the-fold `.webm` videos (`udalekuak_optimized.webm`, `entidades_optimized.webm`, `club_optimized.webm`, `equipos_optimized.webm`, `cursos_optimized.webm`) downloaded `157 KB – 353 KB` each.

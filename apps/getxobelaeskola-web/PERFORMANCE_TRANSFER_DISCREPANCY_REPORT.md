# PERFORMANCE TRANSFER DISCREPANCY REPORT

**Date:** 2026-12-23
**Branch:** `develop`
**HEAD:** `ec62ecd268ecbaade42fe37dd5355448c4b80cac`

## 1. Root Cause of the Discrepancy
The apparent jump from **1.59 MB** (Phase 10E-2) to **9.22 MB** (initial Playwright script) on `/es` is **not** a code regression. It is caused by two measurement-accounting differences:
1. **`Content-Length` on `206 Partial Content` Video Responses:** The initial `perf_audit.mjs` summed `headers['content-length']` for every HTTP response. For `/videos/sea-video-s2.mp4` (`206 Partial Content`), the first range request reported `content-length: 3,725,963` while `bodyBytes` was `0` (aborted range request).
2. **Actual `performance.getEntriesByType('resource')` `transferSize`:** When measured via the browser's Resource Timing API (`perf_inventory.mjs`), `/es` total `transferSize` is **3,326,760 bytes (3.33 MB)** (`sumEncodedBodySize`: `3,691,187` bytes).
3. **Scope of Phase 10E-2's `1.59 MB`:** Phase 10E-2's `1.59 MB` summed only `Image Bytes (1.26 MB) + Video Bytes (0.32 MB)`, excluding HTML (`292 KB`), CSS (`312 KB`), JS chunks, RSC prefetch payloads, and below-the-fold `.webm` videos.

## 2. Top 20 Heavy Resources on `/es` (Desktop `1280x800`)
| # | URL | Type | Status | Body Bytes |
|---:|---|---|---:|---:|
| 1 | `/videos/sea-video-s2.mp4` | media | 206 | 383,627 |
| 2 | `/videos/udalekuak_optimized.webm` | media | 206 | 352,558 |
| 3 | `/videos/entidades_optimized.webm` | media | 206 | 327,185 |
| 4 | `/videos/club_optimized.webm` | media | 206 | 326,123 |
| 5 | `/videos/equipos_optimized.webm` | media | 206 | 320,220 |
| 6 | `/_next/static/css/eaff26ab321fc908.css` | stylesheet | 200 | 312,375 |
| 7 | `/es/` | document | 200 | 291,911 |
| 8 | `/videos/sea-video-s2-poster.webp` | image | 200 | 287,476 |
| 9 | `/videos/sea-video-s3-poster.webp` | image | 200 | 274,370 |
| 10 | `/images/home/parallax/velero_desktop_v2.avif?v=7` | image | 200 | 258,285 |
| 11 | `/images/home/parallax/tierra.webp?v=5` | image | 200 | 190,216 |
| 12 | `/_next/static/chunks/1dd3208c-8d62049e58849241.js` | script | 200 | 172,835 |
| 13 | `/es/cookies/?_rsc=pj7dh` | fetch | 200 | 157,568 |
| 14 | `/videos/cursos_optimized.webm` | media | 206 | 157,562 |
| 15 | `/_next/static/chunks/7217-4177654e9a765697.js` | script | 200 | 154,860 |
| 16 | `/es/auth/login/?_rsc=pj7dh` | fetch | 200 | 141,841 |
| 17 | `/_next/static/chunks/1528-c85256f378e18916.js` | script | 200 | 128,464 |
| 18 | `/_next/static/chunks/8376-d3b8c7142d1e1473.js` | script | 200 | 121,985 |
| 19 | `/images/home/parallax/Fluffy_clouds_drifting_across_sky_202606160528.mp4` | media | 206 | 0 (header: 320,866) |
| 20 | `/videos/sea-video-s2.mp4` (aborted range) | media | 206 | 0 (header: 3,725,963) |

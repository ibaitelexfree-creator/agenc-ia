# PHASE 10E — PERFORMANCE BASELINE

**Date:** 2026-12-20  
**Environment:** Local Next.js Production Server (`npm run start`, `http://localhost:3000`)  
**Tooling:** Playwright Chromium (`1280x800`), Navigation Timing & Resource Response Headers  
**Note:** `lighthouse` CLI is not installed locally; these are local production-server measurements, not live DEVELOP/production measurements.

---

| Route | Load (ms) | TTFB (ms) | DCL (ms) | FCP (ms) | Requests | Total Bytes | Image Bytes | Video Bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/es` | 870 | 389 | 751 | 744 | 44 | 9,064,496 | 1,302,414 | 7,760,954 |
| `/es/rental` | 1211 | 288 | 1183 | 444 | 54 | 659,747 | 657,825 | 0 |
| `/es/academy` | 177 | 44 | 111 | 0 | 31 | 483,878 | 483,405 | 0 |

## Key Observation
- `/es` transfers **7.76 MB of video** (`sea-video-s2.mp4` + `sea-video-s3.mp4` + `Fluffy_clouds_drifting_across_sky_202606160528.mp4`) during initial page load, accounting for **85.6%** of total transferred bytes.

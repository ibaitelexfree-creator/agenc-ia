# PHASE 5 PERFORMANCE BENCHMARK
**Targets:** `https://develop.controlmanager.cloud` and `https://getxobelaeskola.com`  
**Method:** Sandboxed `webview_browser` (last-50 network buffer; `page.evaluate` / Performance API disabled in sandbox, so LCP/FCP/CLS/TTFB/total `transferSize` are **NOT VERIFIED**).

| Metric | `https://develop.controlmanager.cloud/en/` | `https://getxobelaeskola.com/en/` |
|---|---|---|
| Final Status | HTTP 200 | HTTP 200 |
| TTFB / FCP / LCP / CLS | NOT VERIFIED (no `page.evaluate`) | NOT VERIFIED (no `page.evaluate`) |
| Initial Video Requests (before scroll) | **8 videos** (all 5 BlobCard `.webm` + `Fluffy_clouds` + `sea-video-s2.mp4` + `sea-video-s3.mp4`) | **8 videos** (exact same 8 videos) |
| Initial Image Requests (last-50 buffer) | 9 images (`676,788` bytes) | 9 images (`1,182,505` bytes) |
| JavaScript Requests (last-50 buffer) | 23 scripts (gzipped, `transferSize` unavailable) | 24 scripts (gzipped, `transferSize` unavailable) |
| Failed HTTP >= 400 | 0 | 0 |

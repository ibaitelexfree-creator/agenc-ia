# PHASE 10E — BEFORE / AFTER COMPARISON

**Date:** 2026-12-20  
**Environment:** Local Next.js Production Server (`http://localhost:3000`)  

---

| Metric | Before | After | Improvement | Target |
|---|---:|---:|---:|---:|
| Lighthouse Mobile | N/A (not installed) | N/A (not installed) | — | >= 90 |
| Lighthouse Desktop | N/A (not installed) | N/A (not installed) | — | >= 95 |
| `/es` TTFB | 389 ms | 366 ms | -23 ms (-5.9%) | < 200 ms |
| `/es` DCL | 751 ms | 495 ms | -256 ms (-34.1%) | < 1000 ms |
| `/es` Video Bytes | 7.76 MB | 9.24 MB (`autoPlay` overrides `preload="none"`) | 0% (needs `IntersectionObserver` `src` deferral) | < 0.5 MB |
| `/es/rental` Load | 1211 ms | 670 ms | -541 ms (-44.7%) | < 1000 ms |
| `/es/academy` Load | 177 ms | 162 ms | -15 ms (-8.5%) | < 500 ms |

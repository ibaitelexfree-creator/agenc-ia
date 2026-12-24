# PHASE 10E-2 — NETWORK MEASUREMENTS

**Date:** 2026-12-20  
**Environment:** Local Next.js Production Server (`npm run start`, `http://localhost:3000`)  
**Tooling:** Playwright Chromium (`1280x800`)  

---

| Route | Load (ms) | TTFB (ms) | DCL (ms) | FCP (ms) | Requests | Total Bytes | Image Bytes | Video Bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `/es` | 703 | 361 | 414 | 652 | 37 | 1,586,336 | 1,264,342 | 320,866 |
| `/es/rental` | 1241 | 310 | 1210 | 444 | 54 | 659,747 | 657,825 | 0 |
| `/es/academy` | 166 | 46 | 94 | 0 | 31 | 483,878 | 483,405 | 0 |

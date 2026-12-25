# PERFORMANCE FINAL VALIDATION REPORT

**Date:** 2026-12-23
**Environment:** Local Next.js Production Server (`npm run start`, `http://localhost:3000`)
**Tooling:** Playwright Chromium `1.66.1`

## 1. Laboratory Metrics (Desktop `1280x800` & Mobile `390x844`)
| Route | Env | TTFB | FCP | LCP | CLS | DCL | Load |
|---|---|---:|---:|---:|---:|---:|---:|
| `/es` | Desktop | 35 ms | 736 ms | 1,400 ms | 0.0138 | 927 ms | 1,134 ms |
| `/es` | Mobile | 23 ms | 348 ms | 584 ms | 0 | 343 ms | 421 ms |
| `/es/rental` | Desktop | 194 ms | 388 ms | 852 ms | 0.0003 | 384 ms | 493 ms |
| `/es/rental` | Mobile | 62 ms | 248 ms | 584 ms | 0 | 242 ms | 340 ms |
| `/es/academy` | Desktop | 51 ms | 348 ms | 348 ms | 0 | 95 ms | 177 ms |
| `/es/academy` | Mobile | 11 ms | 248 ms | 420 ms | 0 | 53 ms | 128 ms |

## 2. Resource Transfer Summary (`performance.getEntriesByType('resource')`)
- `/es` (Desktop): `transferSize` **3.33 MB** (`3,326,760` B), `67` responses.
- `/es/rental` (Desktop): `transferSize` **7.50 MB** (`7,496,865` B), `64` responses.

## 3. Lighthouse & API Profiling
- **Lighthouse:** Not executed locally (`lighthouse` CLI not installed; npm registry returns 403 in sandbox).
- **API Profiling (`/api/weather`, `/api/sea-state`, `/api/aemet`, `/api/admin/bi`, `/api/student/dashboard-stats`, `/api/evaluation/start`):** Not executed locally (requires live DEVELOP/external API credentials).

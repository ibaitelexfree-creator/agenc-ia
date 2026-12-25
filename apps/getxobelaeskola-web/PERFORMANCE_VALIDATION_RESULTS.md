# PERFORMANCE VALIDATION RESULTS

**Date:** 2026-12-23
**Environment:** Local Next.js Production Server (`npm run start`, `http://localhost:3000`)
**Tooling:** Playwright Chromium `1.66.1` (Desktop `1280x800` & Mobile `390x844`)

## 1. Unit Tests
- `npx vitest run src/components/home-prototypes/LazySeaVideo.test.tsx`: **PASS** (1/1 file, 2/2 tests, 52ms).

## 2. Desktop (`1280x800`) Measurements
| Route | TTFB | DCL | Load | FCP | LCP | CLS | Requests | Total Bytes | JS Bytes | CSS Bytes | Img Bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/es` | 35 ms | 927 ms | 1,134 ms | 736 ms | 1,400 ms | 0.0138 | 57 | 9,220,439 | 893,404 | 322,589 | 1,302,414 |
| `/es/rental` | 194 ms | 384 ms | 493 ms | 388 ms | 852 ms | 0.0003 | 64 | 10,450,393 | 1,347,386 | 313,677 | 7,941,534 |
| `/es/academy` | 51 ms | 95 ms | 177 ms | 348 ms | 348 ms | 0 | 66 | 2,448,146 | 1,330,735 | 313,677 | 483,405 |

## 3. Mobile (`390x844`) Measurements
| Route | TTFB | DCL | Load | FCP | LCP | CLS | Requests | Total Bytes | JS Bytes | CSS Bytes | Img Bytes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/es` | 23 ms | 343 ms | 421 ms | 348 ms | 584 ms | 0 | 68 | 9,479,561 | 1,307,628 | 322,589 | 1,147,312 |
| `/es/rental` | 62 ms | 242 ms | 340 ms | 248 ms | 584 ms | 0 | 57 | 8,110,723 | 1,347,386 | 313,677 | 5,601,864 |
| `/es/academy` | 11 ms | 53 ms | 128 ms | 248 ms | 420 ms | 0 | 66 | 2,271,516 | 1,330,735 | 313,677 | 306,775 |

## 4. Limitations
- **Lighthouse CLI:** Not installed locally (`npx lighthouse` blocked by offline/403 npm registry in sandbox).
- **INP:** Requires user interaction / Lighthouse / field telemetry.
- **Production:** Not measured; local `npm run start` results must not be represented as production measurements.
